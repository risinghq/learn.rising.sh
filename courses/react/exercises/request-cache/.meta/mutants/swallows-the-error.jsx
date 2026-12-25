export function createCache(load) {
  const promises = new Map();

  function get(key) {
    if (promises.has(key)) return promises.get(key);

    const promise = load(key).catch(() => {
      if (promises.get(key) === promise) promises.delete(key);
    });
    promises.set(key, promise);
    return promise;
  }

  function forget(key) {
    promises.delete(key);
  }

  return { get, forget };
}
