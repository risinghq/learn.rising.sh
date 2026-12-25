# From one album to the next

Write `AlbumBrowser` in `album-browser.jsx`. It takes:

- `albums`, an array of `{ id, title }` with at least one album.
- `loadAlbum`, a function that returns a promise of `{ songs }` for an id. It
  has a cache: the same id gives the same promise.

Show a button for each album with its `title`, and below them the songs of the
open album, one `<li>` for each. The first album is open at the start.

- While the first album loads, the page shows `Loading…`.
- A click on a button opens that album. While it loads, the songs of the old
  album stay on the page, inside an element with `aria-busy="true"`. When
  nothing is loading, that element has `aria-busy="false"`.
- The button of the album whose songs you see has `aria-pressed="true"`, the
  others `"false"`.
- With two clicks in a row, the page ends on the last one, whatever the order of
  the answers.

Use `use` and `Suspense`. You need no effect.
