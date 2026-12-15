# A reducer for a todo list

`Todos` in `todos.jsx` already shows a todo list and sends an action for each
click. Write `todoReducer(todos, action)`, which turns the old list and an
action into the new list. A todo is `{ id, text, done }`.

- `{ type: "add", text }` appends a todo with `done: false`. Its `id` is one
  more than the largest id in the list, or `1` for an empty list.
- `{ type: "toggle", id }` flips `done` on the todo with that id.
- `{ type: "remove", id }` drops the todo with that id.
- Any other action returns the list as it was.

A reducer is a pure function. It never changes the list it receives.
