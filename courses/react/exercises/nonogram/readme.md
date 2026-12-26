# Paint by numbers

Write `Nonogram` in `nonogram.jsx`, a puzzle in which numbers tell you which
squares to fill. It takes `picture`, an array of strings, one per row, where `#`
is a filled square:

```jsx
<Nonogram picture={["#.#", "###", ".#."]} />
```

**The clues** count the groups of filled squares in a line, in order. The first
row above is `1 1`, the second is `3`. A line without filled squares is `0`.
Show them in a `<ul aria-label="Column clues">` and a
`<ul aria-label="Row clues">`, one item per line.

**The squares** are buttons in a `<div role="group" aria-label="Squares">`, row
by row. All start empty. A click fills a square, the next one crosses it out,
which is a note that it stays empty, and a third empties it again. The
`aria-label` of a button says where it is and what is in it, such as
`Row 1, column 2: empty`, and then `filled` or `crossed`.

**A finished clue** gets a tick, as in `1 1 ✓`, while the squares you filled in
its line have exactly those groups. Crosses do not count.

**Two buttons** are below the squares, and each is disabled when it has nothing
to do:

- `Undo` takes back the last move, then the one before it, down to the start.
- `Clear` empties every square. That is one move, so `Undo` brings them back.

**The puzzle is solved** when every clue is finished. A `<p role="status">` then
says `Solved! Moves: 5`, and it is empty otherwise. A move that was taken back
does not count.

There is no stylesheet in the folder. If you put the puzzle on a page, a `<div>`
around everything with the class `nonogram`, the number of columns in
`--columns` and this will do:

```css
.nonogram {
  display: grid;
  grid-template-columns: auto auto;
  gap: 0.5rem;
  justify-content: start;
  justify-items: start;
}

.nonogram ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.nonogram [aria-label="Column clues"],
.nonogram [role="group"] {
  display: grid;
  grid-template-columns: repeat(var(--columns), 3rem);
  grid-column: 2;
  text-align: center;
}

.nonogram [role="group"] {
  grid-auto-rows: 3rem;
}

.nonogram [aria-label="Row clues"] {
  line-height: 3rem;
}

.nonogram [aria-label$="filled"] {
  background: #3d36d6;
}

.nonogram [role="status"] {
  grid-column: 1 / -1;
}
```
