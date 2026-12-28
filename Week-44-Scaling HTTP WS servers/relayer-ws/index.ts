import { WebSocketServer, WebSocket } from "ws";

// Create a WebSocket server
const wss = new WebSocketServer({ port: 9090 });

const servers: Set<WebSocket> = new Set();

// Handle connection events
wss.on("connection", (socket) => {
  console.log("New client connected");

  // Add the new socket to the set of servers
  servers.add(socket);

  socket.on("message", (data: string) => {
    try {
      // Broadcast the message to all connected clients
      servers.forEach((server) => {
        if (server !== socket) {
          server.send(data);
        }
      });
    } catch (error) {
      console.error("Error handling message:", error);
    }
  });
});

console.log("WebSocket server is running on ws://localhost:9090");
