import { useEffect } from "react";

export function ChatRoom({ host, room, connect }) {
  const options = { url: `wss://${host}/${room}`, retries: 3 };

  useEffect(() => {
    const connection = connect(options);
    return () => connection.close();
  }, [options, connect]);

  return <h2>Welcome to {room}</h2>;
}
