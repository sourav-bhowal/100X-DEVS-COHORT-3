import { useState } from "react";
import { useEffect } from "react";
import "./App.css";

function App() {
  // state variables
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [message, setMessage] = useState<string>("");

  // connect to server using useEffect so that it runs only once when the component is mounted
  useEffect(() => {
    // connect to server
    const ws = new WebSocket("ws://localhost:8080");

    // Set the socket state to the new WebSocket instance so that it can be used in the component
    setSocket(ws);

    // Listen for errors
    ws.onerror = (error) => {
      console.log("WebSocket error:", error);
    };

    ws.onopen = () => {
      console.log("WebSocket connected");
    };

    ws.onclose = () => {
      console.log("WebSocket closed");
    };

    // listen for messages from server
    ws.onmessage = (event) => {
      alert("Server says: " + event.data);
    };
  }, []);

  // function to send message to server
  function handleSendMessage() {
    // send message to server
    if (socket) {
      socket.send(message);
    }

    // clear the message input
    setMessage("");
  }

  return (
    <div>
      <input
        type="text"
        placeholder="Enter message"
        onChange={(e) => setMessage(e.target.value)}
        value={message}
      />
      <button onClick={handleSendMessage} type="submit">
        Send
      </button>
    </div>
  );
}

export default App;
