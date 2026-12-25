import { expect, test } from "bun:test";
import { createCache } from "./request-cache.jsx";

/** A server that answers when the test says so, and remembers what it was asked. */
function server() {
  const requests = [];
  function load(key) {
    const request = { key };
    request.promise = new Promise((resolve, reject) => {
      request.resolve = resolve;
      request.reject = reject;
    });
    requests.push(request);
    return request.promise;
  }
  return { requests, load, asked: () => requests.map(({ key }) => key) };
}

const outcome = (promise) =>
  promise.then(
    (value) => `answer ${value}`,
    (error) => `error ${error.message}`,
  );

test("1. a key is asked for once, also before the answer", async () => {
  const { requests, load, asked } = server();
  const cache = createCache(load);
  const first = cache.get(7);
  const second = cache.get(7);
  expect(first === second).toBe(true);
  requests[0].resolve("Blue");
  expect(await outcome(first)).toBe("answer Blue");
  expect(await outcome(cache.get(7))).toBe("answer Blue");
  expect(asked()).toEqual([7]);
});

test("2. each key has its own request", async () => {
  const { requests, load, asked } = server();
  const cache = createCache(load);
  const seven = cache.get(7);
  const eight = cache.get(8);
  requests[1]?.resolve("Kind of Blue");
  requests[0].resolve("Blue");
  expect(await outcome(seven)).toBe("answer Blue");
  expect(await outcome(eight)).toBe("answer Kind of Blue");
  expect(asked()).toEqual([7, 8]);
});

test("3. forget drops one key", () => {
  const { load, asked } = server();
  const cache = createCache(load);
  cache.get(7);
  cache.get(8);
  cache.forget(7);
  cache.get(7);
  cache.get(8);
  expect(asked()).toEqual([7, 8, 7]);
});

test("4. a failed request rejects, and the next get tries again", async () => {
  const { requests, load, asked } = server();
  const cache = createCache(load);
  const first = cache.get(7);
  requests[0].reject(new Error("offline"));
  expect(await outcome(first)).toBe("error offline");
  const second = cache.get(7);
  expect(asked()).toEqual([7, 7]);
  requests[1].resolve("Blue");
  expect(await outcome(second)).toBe("answer Blue");
});

test("5. an old failure does not drop the new request", async () => {
  const { requests, load, asked } = server();
  const cache = createCache(load);
  const old = cache.get(7);
  cache.forget(7);
  cache.get(7);
  requests[0].reject(new Error("offline"));
  expect(await outcome(old)).toBe("error offline");
  cache.get(7);
  expect(asked()).toEqual([7, 7]);
});

test("6. two caches do not share their keys", () => {
  const albums = server();
  const artists = server();
  createCache(albums.load).get(7);
  createCache(artists.load).get(7);
  expect(albums.asked()).toEqual([7]);
  expect(artists.asked()).toEqual([7]);
});
