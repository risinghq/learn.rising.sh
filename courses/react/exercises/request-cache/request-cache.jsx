export function createCache(load) {
  return {
    get(key) {
      return load(key);
    },
    forget(key) {},
  };
}
