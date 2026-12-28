import { WebSocketServer } from "ws";

// Create a WebSocket server listening on port 8080
const wss = new WebSocketServer({ port: 8080 });

// Listen for incoming connections (handler for the connection event)
wss.on("connection", (socket) => {
  console.log("Client connected");

  // listen for messages from client
  socket.on("message", (message) => {
    console.log("Received message:", message.toString());

    if (message.toString() === "ping") {
      socket.send("pong");
    }
  });
});
