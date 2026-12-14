export function Counter() {
  let count = 0;
  return (
    <div>
      <output aria-label="count">{count}</output>
      <button onClick={() => (count += 1)}>+</button>
      <button onClick={() => (count = Math.max(0, count - 1))}>-</button>
      <button onClick={() => (count = 0)}>Reset</button>
    </div>
  );
}
