import { useState } from "react";

export function FilterList({ items }) {
  const [query, setQuery] = useState("");
  const visible = items.filter((item) =>
    item.name.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <div>
      <label>
        Filter{" "}
        <input value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      <ul>
        {visible.map((item) => (
          <li key={item.id}>{item.name}</li>
        ))}
      </ul>
    </div>
  );
}
