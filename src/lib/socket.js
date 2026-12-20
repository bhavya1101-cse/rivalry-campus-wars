import { io } from "socket.io-client";

// Real-time server (Render). Override with VITE_SERVER_URL if needed.
export const SERVER_URL = import.meta.env.VITE_SERVER_URL || (location.hostname === "localhost" ? "http://localhost:4000" : "https://rivalry-campus-wars.onrender.com");

export const socket = io(SERVER_URL, { autoConnect: true, transports: ["polling", "websocket"], reconnectionDelay: 1500, reconnectionDelayMax: 4000 });

// A stable id for this browser/player
export function playerId() {
  let id = localStorage.getItem("rivalry-pid");
  if (!id) {
    id = "p_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    localStorage.setItem("rivalry-pid", id);
  }
  return id;
}

/** emit with acknowledgement + timeout (server may be waking up) */
export function ask(event, payload, ms = 15000) {
  return new Promise((resolve) => {
    const t = setTimeout(() => resolve({ ok: false, error: "Server is waking up — try again in a few seconds." }), ms);
    socket.emit(event, payload, (res) => {
      clearTimeout(t);
      resolve(res);
    });
  });
}
