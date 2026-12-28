import { TextInput } from "@repo/ui/text-input";

interface ChatRoomProps {
  params: Promise<{ roomId: string }>;
}

export default async function ChatRoom({ params }: ChatRoomProps) {
  const { roomId } = await params;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        height: "100vh",
        width: "100vw",
      }}
    >
      <div
        style={{
          color: "white",
        }}
      >
        {roomId}
      </div>
      <div>
        <TextInput placeholder="Enter message" />
      </div>
    </div>
  );
}
