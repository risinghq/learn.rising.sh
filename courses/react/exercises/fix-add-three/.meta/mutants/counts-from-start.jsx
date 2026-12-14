import { useState } from "react";

export function Score() {
  const [score, setScore] = useState(0);
  let added = 0;

  function addOne() {
    added += 1;
    setScore(added);
  }

  function addThree() {
    addOne();
    addOne();
    addOne();
  }

  return (
    <div>
      <output aria-label="score">{score}</output>
      <button onClick={addThree}>+3</button>
    </div>
  );
}
