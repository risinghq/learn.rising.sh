# Hints

1. The server has both comments, so nothing is wrong with sending. Look at the
   line that runs when an answer arrives.
2. `handleSubmit` belongs to one render and sees the `comments` of that render,
   however long it waits. Work out what both calls saw.
3. A setter also takes a function, and React calls it with the newest state.
