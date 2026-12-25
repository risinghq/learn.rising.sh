import { useState } from "react";

export function Recipe({ recipe }) {
  const [people, setPeople] = useState(2);
  const [open, setOpen] = useState(false);

  if (recipe === null) return null;

  return (
    <article>
      <h2>
        {recipe.name} for {people}
      </h2>
      <button onClick={() => setPeople(people + 1)}>One more person</button>
      <button aria-expanded={open} onClick={() => setOpen(!open)}>
        Steps
      </button>
      {open && (
        <ol>
          {recipe.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      )}
    </article>
  );
}
