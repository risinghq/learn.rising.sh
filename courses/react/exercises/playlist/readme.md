# Build a playlist editor

Write `Playlist` in `playlist.jsx`. It takes an `initial` playlist, an object
with a `title` and an array of `songs`, and keeps one copy of it in state.

It renders:

- an input labelled `Title` that edits the title;
- a heading that shows the title;
- an ordered list with one item per song. Each item starts with the song's name,
  then a button `Move <song> up` and a button `Remove <song>`. The first song's
  move button is disabled;
- a paragraph `<n> songs`.

The `initial` object and its array are frozen. Changing either in place throws,
so build a new object and a new array for each change.
