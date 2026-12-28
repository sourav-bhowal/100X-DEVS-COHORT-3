import { WebSocketServer, WebSocket } from "ws";

// Create a WebSocket server
const wss = new WebSocketServer({ port: 8080 });

// Interface for a User
interface User {
  roomId: string;
  username: string;
}

// Array to store all connected clients (sockets) using Map instead of Array
let allUsers: Map<WebSocket, User> = new Map();

// Listen for connections. This callback will be called every time a socket connects to the server.
wss.on("connection", (socket) => {
  console.log("Client connected!!");
  // Listen for messages from the socket
  socket.on("message", (message) => {
    // Parse the message as WebSocket messages are sent as strings or binary data only
    const parsedMessage = JSON.parse(message as unknown as string);

    // If the message type is "join", create a new user object and add it to the allUsers map
    if (parsedMessage.type === "join") {
      // Create a new user object
      const newUser: User = {
        roomId: parsedMessage.payload.roomId,
        username: parsedMessage.payload.username,
      };

      // Add the user to the allUsers map using the socket as the key and the user object as the value
      allUsers.set(socket, newUser);

      console.log(`User ${newUser.username} joined room ${newUser.roomId}`);
    }

    // If the message type is "chat", broadcast the message to all users in the same room
    if (parsedMessage.type === "chat") {
      // Get the user object from the allUsers map using the socket as the key
      const currentUser = allUsers.get(socket);

      if (currentUser) {
        // Filter users by the same room as the current user using the roomId property of the user object
        const usersInSameRoom = Array.from(allUsers.entries()).filter(
          ([socket, user]) => user.roomId === currentUser.roomId
        );

        // Iterate over filtered users and send the message
        usersInSameRoom.forEach(([socket, user]) => {
          socket.send(
            JSON.stringify({
              response: {
                username: currentUser.username,
                message: parsedMessage.payload.message,
              },
            })
          );
        });
      }
    }
  });

  // Listen for the close event
  socket.on("close", () => {
    // Remove the user from the allUsers map when the socket is closed
    allUsers.delete(socket);
    console.log("Client disconnected!!");
  });
});
