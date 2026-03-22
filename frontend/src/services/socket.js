import { io } from "socket.io-client";

const defaultSocketUrl = `${window.location.protocol}//${window.location.hostname}:4000`;
const SOCKET_URL = (import.meta.env.VITE_SOCKET_URL?.trim() || defaultSocketUrl).replace(/\/$/, "");

export const socket = io(SOCKET_URL, {
  autoConnect: false,
  transports: ["websocket"]
});
