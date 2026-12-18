import { useState } from "react";

export function Search({ items }) {
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(items);

  function change(event) {
    const next = event.target.value;
    setQuery(next);
    setShown(items.filter((item) => item.includes(next)));
  }

  return (
    <div>
      <input aria-label="search" value={query} onChange={change} />
      <ul>
        {shown.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
