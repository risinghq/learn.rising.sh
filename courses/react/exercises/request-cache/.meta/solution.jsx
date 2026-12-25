export function createCache(load) {
  const promises = new Map();

  function get(key) {
    if (promises.has(key)) return promises.get(key);

    const promise = load(key);
    promises.set(key, promise);
    promise.catch(() => {
      if (promises.get(key) === promise) promises.delete(key);
    });
    return promise;
  }

  function forget(key) {
    promises.delete(key);
  }

  return { get, forget };
}
