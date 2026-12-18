# Build an accordion

Write `Accordion` in `accordion.jsx`. It takes `sections`, an array of
`{ title, body }`, and renders each one as a button with the title and, when the
section is open, a paragraph with the body.

At most one section is open at a time, and the first one starts open. Clicking a
closed section opens it and closes the others. Clicking the open section closes
it. Each button sets `aria-expanded` to `true` when its section is open and
`false` when it is closed.
