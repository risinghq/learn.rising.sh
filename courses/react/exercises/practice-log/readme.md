# A month of practice

Write `PracticeLog` in `practice-log.jsx`. It draws one square per day, darker
the longer somebody practiced the piano. It takes:

- `days`, an array such as `[{ date: "2026-03-01", minutes: 40 }]`.
- `today`, a date such as `"2026-03-02"`.

Show a `<ul className="log">` with one `<li className="day">` per day. Each day
gives the stylesheet its level in the custom property `--level`, a whole number
from 0 to 4:

- 0 minutes is level 0.
- 1 to 15 minutes is level 1, 16 to 30 is level 2, 31 to 45 is level 3.
- Anything longer is level 4.

A color says nothing to a screen reader, so each day also holds its text, such
as `2026-03-01: 40 minutes`. One minute is `1 minute`.

The day that is `today` has `aria-current="date"`, and no other day has that
attribute.

With this stylesheet the days become squares, and the text stays for those who
listen:

```css
.log {
  display: grid;
  grid-template-columns: repeat(7, 1.5rem);
  gap: 0.25rem;
  padding: 0;
  list-style: none;
}

.day {
  height: 1.5rem;
  overflow: hidden;
  text-indent: 2rem;
  white-space: nowrap;
  background: color-mix(in srgb, #3d36d6 calc(var(--level) * 25%), #e4e3f5);
}

.day[aria-current="date"] {
  outline: 2px solid darkorange;
}
```
