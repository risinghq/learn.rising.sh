import { startTransition, useState, ViewTransition } from "react";

export function PackingList({ items }) {
  const [packed, setPacked] = useState([]);
  const [removed, setRemoved] = useState([]);
  const [query, setQuery] = useState("");

  const isPacked = (item) => packed.includes(item.id);
  const kept = items.filter((item) => !removed.includes(item.id));
  const left = kept.filter((item) => !isPacked(item));
  const rows = [...left, ...kept.filter(isPacked)].filter((item) =>
    item.name.toLowerCase().includes(query.toLowerCase()),
  );

  function toggle(id) {
    startTransition(() =>
      setPacked((ids) =>
        ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id],
      ),
    );
  }

  function remove(id) {
    startTransition(() => setRemoved((ids) => [...ids, id]));
  }

  return (
    <>
      <label>
        Find
        <input value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      <p>
        {rows.some((r) => !isPacked(r))
          ? `${rows.filter((r) => !isPacked(r)).length} left to pack`
          : "All packed"}
      </p>
      <ul>
        {rows.map((item) => (
          <ViewTransition key={item.id}>
            <li>
              <button
                type="button"
                aria-pressed={isPacked(item)}
                onClick={() => toggle(item.id)}
              >
                {item.name}
              </button>
              <button
                type="button"
                aria-label={`Remove ${item.name}`}
                onClick={() => remove(item.id)}
              >
                ×
              </button>
            </li>
          </ViewTransition>
        ))}
      </ul>
    </>
  );
}
