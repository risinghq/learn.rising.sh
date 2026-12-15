# Hints

1. Each branch returns a new array. `[...todos, newTodo]`, `todos.map(...)` and
   `todos.filter(...)` all build one and leave `todos` alone.
2. Use a `switch (action.type)`, with the default branch returning `todos`.
3. To toggle, map every todo: the one with the matching id becomes
   `{ ...todo, done: !todo.done }`, and the others stay as they are.
4. `Math.max(0, ...todos.map((t) => t.id)) + 1` gives the next id.
