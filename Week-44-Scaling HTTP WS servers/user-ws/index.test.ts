import { describe, expect, test } from "bun:test";

const WS_URL1 = "ws://localhost:8080";
const WS_URL2 = "ws://localhost:8081";

describe("WebSocket Message Format", () => {
  test("Message test from ws1 to ws2", async () => {

    // Create WebSocket connections
    const ws1 = new WebSocket(WS_URL1);
    const ws2 = new WebSocket(WS_URL2);

    // Wait for both connections to be established
    const waitForConnection = (ws: WebSocket) => {
      return new Promise<void>((resolve) => {
        if (ws.readyState === WebSocket.OPEN) {
          resolve();
        } else {
          ws.onopen = () => resolve();
        }
      });
    };

    // Wait for both WebSocket connections to open
    await Promise.all([waitForConnection(ws1), waitForConnection(ws2)]);

    // Set up message handlers
    const ws1Messages: any[] = [];
    const ws2Messages: any[] = [];

    // Capture messages from ws1 and ws2
    ws1.onmessage = (event) => {
      const message = JSON.parse(event.data);
      ws1Messages.push(message);
    };

    ws2.onmessage = (event) => {
      const message = JSON.parse(event.data);
      ws2Messages.push(message);
    };

    // 1. Join room
    ws1.send(JSON.stringify({
      type: "join",
      room: "room-2",
    }));

    ws2.send(JSON.stringify({
      type: "join",
      room: "room-2",
    }));

    // Wait a bit for join messages
    await new Promise(resolve => setTimeout(resolve, 100));

    // 2. Send chat messages
    ws1.send(JSON.stringify({
      type: "chat",
      room: "room-2",
      message: "Hello from ws1!"
    }));

    ws2.send(JSON.stringify({
      type: "chat",
      room: "room-2",
      message: "Hello from ws2!"
    }));

    // Wait for chat messages
    await new Promise(resolve => setTimeout(resolve, 100));

    // 3. Leave room
    ws1.send(JSON.stringify({
      type: "leave",
      room: "room-2",
    }));

    ws2.send(JSON.stringify({
      type: "leave",
      room: "room-2",
    }));

    // Wait for leave messages
    await new Promise(resolve => setTimeout(resolve, 100));

    // Verify messages were received
    expect(ws1Messages.length).toBeGreaterThan(0);
    expect(ws2Messages.length).toBeGreaterThan(0);

    // Check that join confirmations were received
    expect(ws1Messages.some(msg => msg.type === "info" && msg.message.includes("Joined"))).toBe(true);
    expect(ws2Messages.some(msg => msg.type === "info" && msg.message.includes("Joined"))).toBe(true);

    // Check that chat messages were broadcasted
    expect(ws1Messages.some(msg => msg.type === "chat" && msg.message === "Hello from ws2!")).toBe(true);
    expect(ws2Messages.some(msg => msg.type === "chat" && msg.message === "Hello from ws1!")).toBe(true);

    // Check that leave confirmations were received
    expect(ws1Messages.some(msg => msg.type === "info" && msg.message.includes("Left"))).toBe(true);
    expect(ws2Messages.some(msg => msg.type === "info" && msg.message.includes("Left"))).toBe(true);

    // Close connections
    ws1.close();
    ws2.close();
  });
});
