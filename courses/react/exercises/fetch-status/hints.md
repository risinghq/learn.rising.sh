# Hints

1. Check `state.status` before `action.type`. While loading, three actions
   apply. In every other state, only `fetch` does.
2. Return `state`, not a copy of it, for an action you refuse. A test checks
   that the object is the same one.
3. Build the loading state from nothing: `{ status: "loading" }`. Spreading the
   old state would carry an old `error` into the new load.
