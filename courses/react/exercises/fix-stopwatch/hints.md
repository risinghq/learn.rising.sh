# Hints

1. After the first second the component renders, and its function runs again
   from the top. What happens to `timer`?
2. Start wrote the id into the object of one render. Stop, in a later render,
   reads another object. Both need the same one.
3. The change is on the line that creates `timer`. The rest of the code already
   reads and writes `timer.current`.
