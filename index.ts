import type { ServerWebSocket } from "bun";
import os from "node:os";
import QRCode from 'qrcode';
import HomePage from "./public/index.html";
import Controller from "./public/controller.html";

const PORT = process.env.PORT || 3000;

const clients = new Set<ServerWebSocket>();

const localIp = getLocalIPAddress();
if (!localIp) throw new Error("Could not locate local IP address");

const controllerUrl = `http://${localIp}:${PORT}/controller`;

const qrBuffer = await QRCode.toBuffer(controllerUrl, { width: 200, margin: 1, type: 'png' });

const server = Bun.serve({
    routes: {
        "/qr.png": new Response(new Uint8Array(qrBuffer), { headers: { 'Content-Type': 'image/png' } }),
        "/": HomePage,
        "/controller": Controller,
        "/ws": (req, server) => {
            const url = new URL(req.url);
            const clientType = url.searchParams.get("type");
            if (server.upgrade(req, { data: { clientType } })) return;
            return Response.json({ error: "Upgrade failed" }, { status: 500 });
        },
    },
    websocket: {
        open(ws) {
            clients.add(ws);

            const mainClient = Array.from(clients).find(c => c.data?.clientType === "main");

            if (ws.data.clientType === 'controller' && mainClient) {
                mainClient.send(JSON.stringify({ content: 'controller_connected' }));
            }

            console.log('Client connected');
        },
        message(ws, message) {
            for (const client of clients) {
                if (client !== ws) {
                    client.send(message);
                }
            }
        },
        drain(ws) {},
        close(ws, code, message) {
            clients.delete(ws);
            console.log('Client disconnected');
        },
    },

    development: process.env.ENV === "development" && {
        hmr: true,
        console: true,
    },
});

function getLocalIPAddress() {
    const interfaces = os.networkInterfaces();

    for (const name of Object.keys(interfaces)) {
        if (!interfaces[name]) return null;

        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return null;
}

console.log(`Server running at ${server.url.protocol}//${getLocalIPAddress() ?? 'localhost'}:${server.port}`);
