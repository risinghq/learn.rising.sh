import { useState } from "react";

export function Counter() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <output aria-label="count">{count}</output>
      <button onClick={() => setCount(count + 1)}>+</button>
      <button onClick={() => setCount(Math.max(0, count - 1))}>-</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}
