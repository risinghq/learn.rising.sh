# Hints

1. Read the error under the failing test. It compares two renders: the one that
   says `Loading…` and the one that shows the recipe.
2. Count the hooks each of those renders calls. An early `return` ends the
   function, and the hooks under it are not called.
3. Every hook goes above the first `return`.
