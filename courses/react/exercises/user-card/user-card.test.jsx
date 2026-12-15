import { expect, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
import { UserCard } from "./user-card.jsx";

function deferred() {
  const request = {};
  request.promise = new Promise((resolve, reject) => {
    request.resolve = resolve;
    request.reject = reject;
  });
  return request;
}

function server() {
  const requests = {};
  const fetchUser = (id) => (requests[id] = deferred()).promise;
  return { requests, fetchUser };
}

test("it shows Loading... while the request is pending", () => {
  const { fetchUser } = server();
  render(<UserCard id={1} fetchUser={fetchUser} />);
  expect(screen.getByText("Loading...")).toBeDefined();
});

test("it shows the name when the request resolves", async () => {
  const { requests, fetchUser } = server();
  render(<UserCard id={1} fetchUser={fetchUser} />);
  await act(async () => requests[1].resolve({ name: "Ada" }));
  expect(screen.getByText("Ada")).toBeDefined();
  expect(screen.queryByText("Loading...")).toBeNull();
});

test("it shows Could not load when the request rejects", async () => {
  const { requests, fetchUser } = server();
  render(<UserCard id={1} fetchUser={fetchUser} />);
  await act(async () => requests[1].reject(new Error("offline")));
  expect(screen.getByText("Could not load")).toBeDefined();
});

test("a new id shows Loading... again", async () => {
  const { requests, fetchUser } = server();
  const { rerender } = render(<UserCard id={1} fetchUser={fetchUser} />);
  await act(async () => requests[1].resolve({ name: "Ada" }));
  rerender(<UserCard id={2} fetchUser={fetchUser} />);
  expect(screen.getByText("Loading...")).toBeDefined();
  await act(async () => requests[2].resolve({ name: "Grace" }));
  expect(screen.getByText("Grace")).toBeDefined();
});

test("an old answer that arrives late is ignored", async () => {
  const { requests, fetchUser } = server();
  const { rerender } = render(<UserCard id={1} fetchUser={fetchUser} />);
  rerender(<UserCard id={2} fetchUser={fetchUser} />);
  await act(async () => requests[2].resolve({ name: "Grace" }));
  await act(async () => requests[1].resolve({ name: "Ada" }));
  expect(screen.getByText("Grace")).toBeDefined();
  expect(screen.queryByText("Ada")).toBeNull();
});
