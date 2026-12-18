import { useEffect } from "react";

export function ChatRoom({ host, room, connect }) {
  useEffect(() => {
    const connection = connect({ url: `wss://${host}/${room}`, retries: 3 });
    return () => connection.close();
  }, [room, connect]);

  return <h2>Welcome to {room}</h2>;
}
