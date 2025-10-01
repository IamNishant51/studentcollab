import io from "socket.io-client";

// This singleton socket connects at app level so invites can reach the user anywhere.
let socketInstance = null;

export function getSocket(baseUrl, token) {
  if (!baseUrl) {
    baseUrl =
      typeof window !== "undefined" && window.location.hostname === "localhost"
        ? `${window.location.protocol}//${window.location.hostname}:5000`
        : import.meta.env.VITE_API || "/";
  }
  if (!socketInstance) {
    socketInstance = io(baseUrl, {
      autoConnect: false,
      path: "/socket.io",
      transports: ["websocket", "polling"],
    });
  }
  if (token) {
    socketInstance.auth = { token };
    socketInstance.io.opts.query = { token };
  }
  return socketInstance;
}

export function connectSocket(token) {
  const socket = getSocket(undefined, token);
  if (token && !socket.connected) socket.connect();
  return socket;
}

export function disconnectSocket() {
  if (socketInstance && socketInstance.connected) socketInstance.disconnect();
}
