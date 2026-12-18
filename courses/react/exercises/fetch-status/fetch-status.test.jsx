import { expect, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Profile, fetchReducer } from "./fetch-status.jsx";

const idle = Object.freeze({ status: "idle" });
const loading = Object.freeze({ status: "loading" });
const success = Object.freeze({ status: "success", data: { name: "Ada" } });
const failed = Object.freeze({ status: "error", error: "offline" });

test("fetch starts loading from idle, success and error", () => {
  for (const state of [idle, success, failed])
    expect(fetchReducer(state, { type: "fetch" })).toEqual({
      status: "loading",
    });
});

test("resolve and reject finish a load", () => {
  const data = { name: "Grace" };
  expect(fetchReducer(loading, { type: "resolve", data })).toEqual({
    status: "success",
    data,
  });
  expect(fetchReducer(loading, { type: "reject", error: "offline" })).toEqual({
    status: "error",
    error: "offline",
  });
});

test("cancel returns a load to idle", () => {
  expect(fetchReducer(loading, { type: "cancel" })).toEqual({ status: "idle" });
});

test("a second fetch while loading changes nothing", () => {
  expect(fetchReducer(loading, { type: "fetch" })).toBe(loading);
});

test("an answer that arrives while nothing loads is ignored", () => {
  for (const state of [idle, success, failed]) {
    expect(fetchReducer(state, { type: "resolve", data: {} })).toBe(state);
    expect(fetchReducer(state, { type: "reject", error: "late" })).toBe(state);
  }
});

test("cancel while nothing loads changes nothing", () => {
  for (const state of [idle, success, failed])
    expect(fetchReducer(state, { type: "cancel" })).toBe(state);
});

test("an unknown action changes nothing", () => {
  expect(fetchReducer(loading, { type: "reset" })).toBe(loading);
});

function deferred() {
  const request = {};
  request.promise = new Promise((resolve, reject) => {
    request.resolve = resolve;
    request.reject = reject;
  });
  return request;
}

function server() {
  const requests = [];
  const load = () => {
    const request = deferred();
    requests.push(request);
    return request.promise;
  };
  return { requests, load };
}

test("Load shows the name, and a failed retry shows only the error", async () => {
  const user = userEvent.setup();
  const { requests, load } = server();
  render(<Profile load={load} />);
  expect(screen.getByText("Not loaded")).toBeDefined();
  await user.click(screen.getByRole("button", { name: "Load" }));
  expect(screen.getByText("Loading...")).toBeDefined();
  await act(async () => requests[0].resolve({ name: "Ada" }));
  expect(screen.getByText("Ada")).toBeDefined();
  await user.click(screen.getByRole("button", { name: "Load" }));
  await act(async () => requests[1].reject(new Error("offline")));
  expect(screen.getByRole("alert").textContent).toBe("offline");
  expect(screen.queryByText("Ada")).toBeNull();
});

test("an answer that lands after Cancel does not show", async () => {
  const user = userEvent.setup();
  const { requests, load } = server();
  render(<Profile load={load} />);
  await user.click(screen.getByRole("button", { name: "Load" }));
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  await act(async () => requests[0].resolve({ name: "Ada" }));
  expect(screen.getByText("Not loaded")).toBeDefined();
  expect(screen.queryByText("Ada")).toBeNull();
});
