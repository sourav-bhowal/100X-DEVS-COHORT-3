import { useMemo, useState, useEffect } from "react";

// Interface for the message object
interface Message {
  username: string;
  message: string;
}

// Main App component
export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState("");
  const [roomId, setRoomId] = useState("");
  const [username, setUsername] = useState("");
  const [joined, setJoined] = useState(false);

  // Create a new WebSocket connection when the component is mounted
  // useMemo is used so that the connection is not created on every re-render
  const ws = useMemo(() => new WebSocket("ws://localhost:8080"), []);

  // Event listeners for the WebSocket connection
  useEffect(() => {
    ws.onopen = () => {
      console.log("Connected to server");
    };

    // When a message is received from the server, add it to the messages state
    ws.onmessage = (event) => {
      // Parse the message as JSON
      const parsedMessage = JSON.parse(event.data);
      // Add the message to the messages state
      setMessages((prevMessages) => [
        ...prevMessages,
        {
          username: parsedMessage.response.username,
          message: parsedMessage.response.message,
        },
      ]);
    };

    // When the connection is closed, log a message
    ws.onclose = () => {
      console.log("Disconnected from server");
    };
  }, [ws]);

  // Handle form submission for joining a room
  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    // Send the join message to the server
    ws.send(
      JSON.stringify({
        type: "join",
        payload: {
          roomId,
          username,
        },
      })
    );
    setJoined(true);
  };

  // Handle form submission for sending a chat message
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Send the user input to the server as a chat message
    ws.send(
      JSON.stringify({
        type: "chat",
        payload: {
          message: userInput,
        },
      })
    );
    setUserInput("");
  };

  return (
    <main className="max-w-5xl mx-auto text-white h-screen flex flex-col">
      <h1 className="text-3xl font-bold text-center mt-8">Chat App</h1>
      {!joined ? (
        <form onSubmit={handleJoin} className="mt-8 flex flex-col items-center">
          <input
            type="text"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            placeholder="Enter Room ID"
            className="border border-gray-300 rounded p-2 mb-4 w-1/2"
          />
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter Username"
            className="border border-gray-300 rounded p-2 mb-4 w-1/2"
          />
          <button
            type="submit"
            className="bg-blue-500 text-white rounded p-2 w-1/2 cursor-pointer"
          >
            Join Room
          </button>
        </form>
      ) : (
        <div className="flex flex-col mt-5 flex-grow">
          <div className="w-full flex flex-grow border border-gray-300 rounded p-4 overflow-y-auto">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`mb-2 rounded-lg p-2 w-fit ${
                  msg.username === username
                    ? "bg-blue-500 text-white self-start"
                    : "bg-white text-black self-end"
                }`}
              >
                {msg.username === username ? "You" : msg.username}:{" "}
                {msg.message}
              </div>
            ))}
          </div>
          <form onSubmit={handleSubmit} className="mt-8 flex">
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Enter your message"
              className="border border-gray-300 rounded p-2 w-full"
            />
            <button
              type="submit"
              className="bg-blue-500 text-white rounded p-2 w-32 ml-2 cursor-pointer"
            >
              Send
            </button>
          </form>
        </div>
      )}
    </main>
  );
}
