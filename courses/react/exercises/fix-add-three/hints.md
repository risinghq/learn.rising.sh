# Hints

1. `score` is a constant inside one render. All three calls read the same value.
2. Each call asks React to set the score to that value plus one, so the last
   request wins with the same number as the first.
3. Pass a function to the setter: `setScore((s) => s + 1)`. React calls it with
   the newest score, after the earlier updates in the queue.
