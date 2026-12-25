# The page that dies when the data arrives

`Recipe` in `fix-early-return.jsx` shows a recipe, a button that adds a person
and a button that hides or shows its steps. While `recipe` is `null`, it is
still loading and the component says `Loading…`.

Open it with a recipe that is already there and it works. Open it while the
recipe loads and the page goes blank the moment the recipe arrives.

Find what is in the wrong place and move it. What the component shows must stay
the same.
