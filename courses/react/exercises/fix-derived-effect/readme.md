# The search that renders twice

`Search` in `fix-derived-effect.jsx` filters a list of `items` by what you type.
It works, but it keeps the filtered list in state and copies it there from an
effect. Every keystroke renders the component twice, and the first of the two
renders shows the new query next to the old list.

Fix `Search` so that each keystroke, and each new `items` prop, renders it once.
The list must still match both the query and the latest `items`.
