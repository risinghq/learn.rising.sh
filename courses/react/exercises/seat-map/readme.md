# Pick your seats

Write `SeatMap` in `seat-map.jsx`, the page of a small theater where you choose
where to sit. It takes:

- `rows`, the names of the rows, such as `["A", "B"]`.
- `seatsPerRow`, a number.
- `taken`, the seats already sold, such as `["A2"]`.

Show one button per seat, row by row, named `A1`, `A2` and so on, with the class
`seat`. A click picks the seat, and another click lets it go. A picked seat has
`aria-pressed="true"` and the others have `aria-pressed="false"`. A taken seat
is disabled.

The buttons sit in a `<div role="group" aria-label="Seats">`. It gives the
stylesheet the number of columns in the custom property `--columns`.

Below them, a `<p>` lists the picked seats in the order of the map, not in the
order of the clicks: `Your seats: A1, B3`. With none picked, it says
`No seats yet`.

There is no stylesheet in the folder. The exercise is ready for this one:

```css
[role="group"] {
  display: grid;
  grid-template-columns: repeat(var(--columns), 3rem);
  gap: 0.5rem;
}

.seat[aria-pressed="true"] {
  background: #3d36d6;
  color: white;
}
```
