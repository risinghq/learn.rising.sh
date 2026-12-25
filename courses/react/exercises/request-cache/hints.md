# Hints

1. Keep the promises in a `Map`, not the answers. A promise exists as soon as
   the request is sent, so a second caller can share it.
2. Create the `Map` inside `createCache`. Outside, all caches would share their
   keys.
3. `promise.catch(…)` runs a function when the request fails, and it returns
   another promise. Store and return the original one.
4. In that function, look at what the map holds for the key now. Drop it only if
   it is the promise that failed.
