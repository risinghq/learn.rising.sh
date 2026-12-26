# A puzzle you can play

You make a small drawing game and give it an Undo button. Each move saves the
drawing in an array, so going back means taking the last one off. You draw three
squares, press Undo, and nothing happens. You press it again. Nothing.

You print the length of the array. It goes down by one with each click, as it
should. So Undo does its work, and the drawing it brings back looks exactly like
the one you wanted to leave.

Try it: draw three squares and press Undo. Then look at `click` and find out
why.

```jsx playground
import { useState } from "react";

const BLANK = [false, false, false, false, false, false];

export default function App() {
  const [drawings, setDrawings] = useState([BLANK]);
  const drawing = drawings.at(-1);

  function click(i) {
    drawing[i] = !drawing[i];
    setDrawings([...drawings, drawing]);
  }

  return (
    <>
      {drawing.map((filled, i) => (
        <button
          key={i}
          aria-label={`Square ${i + 1}`}
          aria-pressed={filled}
          onClick={() => click(i)}
          style={{
            width: 40,
            height: 40,
            background: filled ? "#3d36d6" : "white",
          }}
        />
      ))}
      <p>Saved drawings: {drawings.length}</p>
      <button
        disabled={drawings.length === 1}
        onClick={() => setDrawings(drawings.slice(0, -1))}
      >
        Undo
      </button>
    </>
  );
}
```

There is only one drawing. `drawing[i] = …` changes the array that is already
saved, and then the same array is saved once more. After three moves the list
holds it four times, and every step back leads to the same place.

`drawing.with(i, !drawing[i])` returns a new array with one item changed. Save
that instead, and Undo works, without a change to Undo.

In the state lesson, changing an array in place meant that the page did not show
the change. Here the page does show it, and the damage is in the past. That is
what you get for never changing state: every old value is still what it was, and
a list of them is a history.

## One piece of state

In this lesson you build a whole game. It is a puzzle in which the numbers
beside a grid say how many squares in a row belong together. `2 1` means two
filled squares, a gap, and one more. From the numbers of all rows and columns,
you find the picture.

The page shows a lot of things: the squares, the numbers, a tick at each number
that is done, how many moves you made, and whether the puzzle is solved. It is
tempting to give each its own state. Suppose you start with `solved`, and set it
to `true` in the click that fills the last square.

It works. Then you press Undo. A square is empty again, and the page still says
"Solved!" above it.

You can add `setSolved(false)` to Undo. Then Clear has the same fault, and after
that the next button you think of. What they have in common is that `solved` was
never a fact of its own. It follows from the squares, like the numbers with a
tick and the count of moves. So the list of grids is the only state, and the
rest is worked out from it in each render.

## What does solved mean?

One question is left, and it is about the puzzle, not about React. You know the
picture, so you could compare the squares with it.

Guess first. This puzzle has two rows and two columns, and each number is `1`.
Its picture has the top left and the bottom right square filled. A player fills
the other two, top right and bottom left. Is it solved?

1. No, the picture is another one.
2. Yes.

<details data-answer="2">
<summary>Result</summary>

Yes. One square in each row and one in each column, as the numbers asked. The
player cannot know which of the two you had in mind.

</details>

A game that says no here has a bug that its author will not see, since they know
the picture. Compare the numbers: work out the clues of what the player filled,
with the same function that made the clues of the picture.

## Build it

Go in small steps, and let the tests tell you when each one is done:

1. The clues of a line, as a function without any React.
2. The squares, with a click that goes through the three states.
3. The ticks.
4. Undo and Clear.
5. The message at the end.

```exercise
nonogram
```

To play it, paste your component into the playground above, in place of what is
there, and add an `App`:

```jsx
export default function App() {
  return <Nonogram picture={["#.#.#", "#####", ".###."]} />;
}
```

A second puzzle after the first needs an empty grid and no moves. You know what
starts a component over: `<Nonogram key={level} picture={PICTURES[level]} />`.
