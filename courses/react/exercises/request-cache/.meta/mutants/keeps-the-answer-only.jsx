export function createCache(load) {
  const answers = new Map();

  async function get(key) {
    if (!answers.has(key)) answers.set(key, await load(key));
    return answers.get(key);
  }

  function forget(key) {
    answers.delete(key);
  }

  return { get, forget };
}
