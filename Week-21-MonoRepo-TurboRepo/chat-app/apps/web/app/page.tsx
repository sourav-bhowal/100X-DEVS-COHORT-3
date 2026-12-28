"use client";
import { TextInput } from "@repo/ui/text-input";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Home() {
  const router = useRouter();
  const [roomId, setRoomId] = useState("");
  return (
    <main
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        width: "100vw",
      }}
    >
      <h1>Home</h1>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          flexDirection: "column",
        }}
      >
        <TextInput
          placeholder="Enter roomId"
          onChange={(e) => {
            setRoomId(e.target.value);
          }}
        />
        <button
          onClick={() => {
            router.push(`/chat/${roomId}`);
          }}
        >
          Join Room
        </button>
      </div>
    </main>
  );
}
