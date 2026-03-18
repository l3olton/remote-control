interface Config {
  onMessage?: EventListenerOrEventListenerObject;
  onError?: EventListenerOrEventListenerObject;
}

export function connect(url: string, { onMessage, onError }: Config) {
  try {
    const wsClient = new WebSocket(url);
    onMessage && wsClient.addEventListener('message', onMessage);
    onError && wsClient.addEventListener('error', onError);

    return wsClient;
  } catch (error) {
    console.error("Error connecting to websocket server: ", error);
  }
}
