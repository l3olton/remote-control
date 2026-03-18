import { connect} from "./wsClient.ts";

let wsClient: WebSocket;

function onMessage(event: Event) {
  console.log('Received', event);
}

function onError(error: Event) {
  console.error("Websocket error: ", error);
}

function send(message: string) {
  try {
    wsClient.send(JSON.stringify({ content: message }));
  } catch (error) {
    console.error("Error sending message: ", error);
  }
}

window.addEventListener('load', () => {
  const newClient = connect(`ws://${window.location.host}/ws?type=controller`, { onMessage, onError });
  if (!newClient)
    throw new Error("Could not connect to websocket server");
  wsClient = newClient;
});

const buttons = document.querySelectorAll('[data-btn_label]');

buttons.forEach(btn => {
  const btnLabel = btn.dataset.btn_label;

  btn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    handlePress(btnLabel);
  });

  btn.addEventListener('touchend', (e) => {
    e.preventDefault();
  });

  btn.addEventListener('mousedown', () => {
    handlePress(btnLabel);
  });

  btn.addEventListener('mouseup', () => {
  });

  btn.addEventListener('mouseleave', () => {
  });
});

// TODO: create types for valid button labels
const handlePress = (btnLabel: string) => {
  send(btnLabel);
}
