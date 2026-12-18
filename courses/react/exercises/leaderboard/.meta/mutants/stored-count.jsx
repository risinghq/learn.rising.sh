import { useState } from "react";

function byScore(a, b) {
  return b.score - a.score || a.name.localeCompare(b.name);
}

function byName(a, b) {
  return a.name.localeCompare(b.name);
}

export function Leaderboard({ players }) {
  const [order, setOrder] = useState("score");
  const [hideZero, setHideZero] = useState(false);
  const [count] = useState(players.length);

  const shown = players
    .filter((p) => !hideZero || p.score > 0)
    .toSorted(order === "score" ? byScore : byName);

  return (
    <section>
      <label>
        Sort by
        <select value={order} onChange={(e) => setOrder(e.target.value)}>
          <option value="score">Score</option>
          <option value="name">Name</option>
        </select>
      </label>
      <label>
        <input
          type="checkbox"
          checked={hideZero}
          onChange={(e) => setHideZero(e.target.checked)}
        />
        Hide players with no points
      </label>
      <ol>
        {shown.map((p) => (
          <li key={p.id}>
            {p.name}: {p.score}
          </li>
        ))}
      </ol>
      <p>
        Showing {count} of {players.length}
      </p>
    </section>
  );
}
