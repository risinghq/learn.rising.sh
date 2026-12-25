# Ask once

Write `createCache` in `request-cache.jsx`. It takes a function `load` that
sends a request for a key and returns a promise, and it returns an object with
two functions:

```jsx
const albums = createCache((id) => fetchAlbum(id));

albums.get(7); // sends the request, returns its promise
albums.get(7); // returns the same promise
albums.forget(7); // the next get(7) sends a new request
```

- `get(key)` returns a promise. While the cache remembers a key, every call
  returns the very same promise, also before the answer is there.
- `forget(key)` drops one key and leaves the others.
- A request that failed is dropped on its own, so the next `get` tries again.
  The promise that failed still rejects for whoever holds it.
- When a key is forgotten and asked for again, the old request may still fail
  later. That must not drop the new one.

There is no component in this exercise. The cache lives outside of them.
