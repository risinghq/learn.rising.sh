# A heart that answers at once

Write `LikeButton` in `like-button.jsx`. It takes:

- `initial`, an object `{ liked, likes }`: whether you like the photo, and how
  many people do.
- `save`, a function that gets `true` or `false` and returns a promise of a new
  `{ liked, likes }` from the server.

Show one button with the text `Like (4)` and with `aria-pressed`.

- A click changes the button at once: pressed and one more, or not pressed and
  one less. It does not wait for the server.
- When the server answers, the button shows what it said. Others may have liked
  the photo meanwhile, so its number can be another.
- When saving fails, the button goes back to what the server last said, and an
  element with `role="alert"` says `Could not save your like`. The next click
  removes that message.
- A click while another is being saved turns around what the button shows.
