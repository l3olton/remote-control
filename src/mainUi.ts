import { connect } from "./wsClient.ts";

function toggleModal() {
  const modal = document.getElementById("connect-remote-modal");
  if (!modal) return;
  const isHidden = modal.classList.contains("display-none");

  if (isHidden) {
    modal.classList.remove("display-none");
  } else {
    modal.classList.add("display-none");
  }
}

const modalToggleBtns = document.querySelectorAll("[data-modal_toggle]");
modalToggleBtns.forEach(toggleBtn => {
  toggleBtn.addEventListener("click", toggleModal);
});

let current = { x: 1, y: 1 };

// TODO: extract types
function getCurrentId(c: { x: number; y: number }) {
  return `${c.x},${c.y}`;
}

function right() {
  if (current.x === 3)
    current.x = 1;
  else
    current.x++;
}

function left() {
  if (current.x === 1)
    current.x = 3;
  else
    current.x--;
}

function up() {
  if (current.y === 3)
    current.y = 1;
  else
    current.y++;
}

function down() {
  if (current.y === 1)
    current.y = 3;
  else
    current.y--;
}

// TODO: find proper type
function onMessage(event: any) {
  const message = JSON.parse(event.data);

  if (current.x <= 3 && current.x >= 1 && current.y <= 3 && current.y >= 1) {
    document.getElementById(getCurrentId(current))?.classList.add('bg-black');
    document.getElementById(getCurrentId(current))?.classList.remove('bg-white');
  }

  switch (message.content) {
    case 'controller_connected':
      toggleModal();
      break;
    case 'up':
      up();
      break;
    case 'right':
      right();
      break;
    case 'down':
      down();
      break;
    case 'left':
      left();
      break;
  }

  document.getElementById(getCurrentId(current))?.classList.add('bg-white');
}

function onError(error: Event) {
  console.log("Websocket error: ", error);
}

function getQrCode() {
  const qrImage = document.createElement("img");
  qrImage.src = '/qr.png';
  qrImage.classList.add("radius-10px");
  qrImage.alt = "QR Code";
  const qrPlaceholder = document.getElementById("qr-placeholder");
  qrPlaceholder?.replaceWith(qrImage);
}

window.addEventListener('load', () => {
  getQrCode();
  connect(`ws://${window.location.host}/ws?type=main`, { onMessage, onError });
});
