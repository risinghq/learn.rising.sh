# The button that stops counting

`AddButton` in `fix-lost-click.jsx` counts how often it was clicked and shows
the number after its text: `Add milk (2)`. It passes every other prop on to the
`<button>`, so a page can disable it or give it a label.

It counted well until a page gave it an `onClick` of its own. That page hears
every click, and the number never appears.

Make both work: the button counts, and then calls the `onClick` it was given
with the event. Without an `onClick`, it only counts.
