import { expect, test } from "bun:test";
import { render } from "@testing-library/react";
import { ChatRoom } from "./fix-reconnect.jsx";

function server() {
  const log = [];
  const connect = (options) => {
    log.push(`open ${options.url}`);
    return { close: () => log.push(`close ${options.url}`) };
  };
  return { log, connect };
}

test("it connects to the room", () => {
  const { log, connect } = server();
  render(<ChatRoom host="chat.dev" room="general" connect={connect} />);
  expect(log).toEqual(["open wss://chat.dev/general"]);
});

test("rendering again with the same props keeps the connection", () => {
  const { log, connect } = server();
  const { rerender } = render(
    <ChatRoom host="chat.dev" room="general" connect={connect} />,
  );
  rerender(<ChatRoom host="chat.dev" room="general" connect={connect} />);
  rerender(<ChatRoom host="chat.dev" room="general" connect={connect} />);
  expect(log).toEqual(["open wss://chat.dev/general"]);
});

test("a new room closes the old connection and opens one", () => {
  const { log, connect } = server();
  const { rerender } = render(
    <ChatRoom host="chat.dev" room="general" connect={connect} />,
  );
  rerender(<ChatRoom host="chat.dev" room="music" connect={connect} />);
  expect(log).toEqual([
    "open wss://chat.dev/general",
    "close wss://chat.dev/general",
    "open wss://chat.dev/music",
  ]);
});

test("a new host reconnects too", () => {
  const { log, connect } = server();
  const { rerender } = render(
    <ChatRoom host="chat.dev" room="general" connect={connect} />,
  );
  rerender(<ChatRoom host="chat.io" room="general" connect={connect} />);
  expect(log.at(-1)).toBe("open wss://chat.io/general");
});

test("leaving the screen closes the connection", () => {
  const { log, connect } = server();
  const { unmount } = render(
    <ChatRoom host="chat.dev" room="general" connect={connect} />,
  );
  unmount();
  expect(log).toEqual([
    "open wss://chat.dev/general",
    "close wss://chat.dev/general",
  ]);
});
