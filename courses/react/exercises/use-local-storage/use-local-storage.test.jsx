import { beforeEach, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useLocalStorage } from "./use-local-storage.jsx";

beforeEach(() => localStorage.clear());

test("an empty store gives the initial value", () => {
  const { result } = renderHook(() => useLocalStorage("theme", "light"));
  expect(result.current[0]).toBe("light");
});

test("a saved value wins over the initial one", () => {
  localStorage.setItem("theme", JSON.stringify("dark"));
  const { result } = renderHook(() => useLocalStorage("theme", "light"));
  expect(result.current[0]).toBe("dark");
});

test("setting a value saves it as JSON", () => {
  const { result } = renderHook(() => useLocalStorage("prefs", { size: 1 }));
  act(() => result.current[1]({ size: 3, tags: ["a"] }));
  expect(result.current[0]).toEqual({ size: 3, tags: ["a"] });
  expect(localStorage.getItem("prefs")).toBe('{"size":3,"tags":["a"]}');
});

test("the setter takes a function of the previous value", () => {
  const { result } = renderHook(() => useLocalStorage("count", 0));
  act(() => result.current[1]((n) => n + 1));
  act(() => result.current[1]((n) => n + 1));
  expect(result.current[0]).toBe(2);
  expect(localStorage.getItem("count")).toBe("2");
});

test("a new component starts from what the last one saved", () => {
  const first = renderHook(() => useLocalStorage("count", 0));
  act(() => first.result.current[1](7));
  first.unmount();
  const second = renderHook(() => useLocalStorage("count", 0));
  expect(second.result.current[0]).toBe(7);
});

test("two keys stay apart", () => {
  const a = renderHook(() => useLocalStorage("a", 1));
  const b = renderHook(() => useLocalStorage("b", 2));
  act(() => a.result.current[1](10));
  expect(b.result.current[0]).toBe(2);
  expect(localStorage.getItem("b")).toBe("2");
});
