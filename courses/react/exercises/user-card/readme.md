# Load a user

Write `UserCard` in `user-card.jsx`. It takes an `id` and a function
`fetchUser`. `fetchUser(id)` returns a promise of `{ name }`.

- While the promise is pending, `UserCard` shows `Loading...`.
- When it resolves, `UserCard` shows the name.
- When it rejects, `UserCard` shows `Could not load`.
- When `id` changes, `UserCard` loads the new user and shows `Loading...` again.
  An answer for an old `id` that arrives late must be ignored.
