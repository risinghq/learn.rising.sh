import { useEffect } from "react";

export function ChatRoom({ host, room, connect }) {
  useEffect(() => {
    connect({ url: `wss://${host}/${room}`, retries: 3 });
  }, [host, room, connect]);

  return <h2>Welcome to {room}</h2>;
}
