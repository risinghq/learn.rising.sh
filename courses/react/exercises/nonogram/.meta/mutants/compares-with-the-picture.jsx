import { useState } from "react";

const NEXT = { empty: "filled", filled: "crossed", crossed: "empty" };

/** `[true, false, true]` becomes `"1 1"`. */
function clueOf(line) {
  const groups = line
    .map((filled) => (filled ? "#" : "."))
    .join("")
    .split(".")
    .filter((group) => group !== "");
  return groups.map((group) => group.length).join(" ") || "0";
}

function cluesOf(rows) {
  const columns = rows[0].map((_, column) => rows.map((row) => row[column]));
  return { rows: rows.map(clueOf), columns: columns.map(clueOf) };
}

function Clues({ name, wanted, reached }) {
  return (
    <ul aria-label={name}>
      {wanted.map((clue, i) => (
        <li key={i}>{clue === reached[i] ? `${clue} ✓` : clue}</li>
      ))}
    </ul>
  );
}

export function Nonogram({ picture }) {
  const blank = picture.map((row) => [...row].map(() => "empty"));
  const [grids, setGrids] = useState([blank]);
  const grid = grids.at(-1);

  const wanted = cluesOf(picture.map((row) => [...row].map((c) => c === "#")));
  const reached = cluesOf(grid.map((row) => row.map((s) => s === "filled")));
  const solved = grid.every((row, r) =>
    row.every((s, c) => (s === "filled") === (picture[r][c] === "#")),
  );
  const isBlank = grid.flat().every((square) => square === "empty");

  function click(row, column) {
    const next = grid.with(
      row,
      grid[row].with(column, NEXT[grid[row][column]]),
    );
    setGrids([...grids, next]);
  }

  return (
    <div className="nonogram" style={{ "--columns": picture[0].length }}>
      <Clues
        name="Column clues"
        wanted={wanted.columns}
        reached={reached.columns}
      />
      <Clues name="Row clues" wanted={wanted.rows} reached={reached.rows} />
      <div role="group" aria-label="Squares">
        {grid.map((squares, row) =>
          squares.map((square, column) => (
            <button
              key={`${row} ${column}`}
              aria-label={`Row ${row + 1}, column ${column + 1}: ${square}`}
              onClick={() => click(row, column)}
            >
              {square === "crossed" && "×"}
            </button>
          )),
        )}
      </div>
      <button
        disabled={grids.length === 1}
        onClick={() => setGrids(grids.slice(0, -1))}
      >
        Undo
      </button>
      <button disabled={isBlank} onClick={() => setGrids([...grids, blank])}>
        Clear
      </button>
      <p role="status">{solved && `Solved! Moves: ${grids.length - 1}`}</p>
    </div>
  );
}
