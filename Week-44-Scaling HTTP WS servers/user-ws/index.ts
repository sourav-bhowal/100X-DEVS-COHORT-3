import { WebSocketServer, WebSocket } from "ws";

const PORT = Number(process.env.PORT) || 8080;

// Create a WebSocket server
const wss = new WebSocketServer({ port: PORT });

const RELAY_URL = "ws://localhost:9090";
let relayerWs: WebSocket;

// Initialize relayer connection
function connectToRelayer() {
  relayerWs = new WebSocket(RELAY_URL);

  relayerWs.on("open", () => {
    console.log("Connected to relayer");
  });

  relayerWs.on("message", (data: string) => {
    try {
      const message: ChatMessage = JSON.parse(data.toString());
      
      // Broadcast message from relayer to local rooms
      if (message.type === "chat") {
        const room = chatRooms.get(message.room); // Get the room by name
        if (room) {
          room.sockets.forEach((socket) => {  // Broadcast to all sockets in the room
            if (socket.readyState === WebSocket.OPEN) {
              socket.send(JSON.stringify(message));
            }
          });
        }
      }
    } catch (error) {
      console.error("Error handling relayer message:", error);
    }
  });

  relayerWs.on("error", (error) => {
    console.error("Relayer connection error:", error);
  });

  relayerWs.on("close", () => {
    console.log("Relayer connection closed, attempting to reconnect...");
    setTimeout(connectToRelayer, 5000);
  });
}

// Connect to relayer
connectToRelayer();

// Define the structure of chat messages
interface ChatMessage {
  room: string;
  message?: string;
  type: "join" | "chat" | "leave";
}

// Define the structure of a chat room
interface ChatRoom {
  sockets: Set<WebSocket>;
  messages?: ChatMessage[];
  roomName: string;
}

// Store chat rooms in a Map
const chatRooms = new Map<string, ChatRoom>();

// Handle connection events
wss.on("connection", (socket) => {
  console.log("New client connected");

  // Track which rooms this socket has joined for cleanup
  const joinedRooms = new Set<string>();

  // Handle incoming messages
  socket.on("message", (data: string) => {
    try {
      const message: ChatMessage = JSON.parse(data);

      // Join a chat room if type is "join"
      if (message.type === "join") {
        const roomName = message.room;
        if (!chatRooms.has(roomName)) {
          chatRooms.set(roomName, {
            sockets: new Set<WebSocket>(),
            messages: [],
            roomName: roomName,
          });
        }
        const room = chatRooms.get(roomName);
        room?.sockets.add(socket);
        joinedRooms.add(roomName);
        socket.send(
          JSON.stringify({ type: "info", message: `Joined room: ${roomName}` })
        );
      }

      // Send chat messages to room members
      else if (message.type === "chat") {
        // Forward only chat messages to the relayer (if connected)
        if (relayerWs && relayerWs.readyState === WebSocket.OPEN) {
          relayerWs.send(data);
        }

        const roomName = message.room;
        const room = chatRooms.get(roomName);
        if (room && room.sockets.has(socket)) {
          room.messages?.push(message); 
          // Broadcast to all users in the room
          room.sockets.forEach((s) => {
            if (s.readyState === WebSocket.OPEN) {
              s.send(JSON.stringify(message));
            }
          });
        } else {
          socket.send(
            JSON.stringify({ type: "error", message: "Not in this room" })
          );
        }
      }
      // Handle leave messages
      else if (message.type === "leave") {
        const roomName = message.room;
        const room = chatRooms.get(roomName);
        if (room) {
          room.sockets.delete(socket);
          joinedRooms.delete(roomName);
          socket.send(
            JSON.stringify({ type: "info", message: `Left room: ${roomName}` })
          );

          // Clean up empty rooms
          if (room.sockets.size === 0) {
            chatRooms.delete(roomName);
          }
        }
      }
    } catch (error) {
      console.error("Error processing message:", error);
      socket.send(
        JSON.stringify({ type: "error", message: "Invalid message format" })
      );
    }
  });
});

console.log("WebSocket server is running on ws://localhost:" + PORT);
