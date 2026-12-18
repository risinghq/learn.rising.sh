import { useEffect, useState } from "react";

export function Search({ items }) {
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(items);

  useEffect(() => {
    setShown(items.filter((item) => item.includes(query)));
  }, [items, query]);

  return (
    <div>
      <input
        aria-label="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <ul>
        {shown.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
