# Move a commit to a new branch

You committed `Add a drift correction` on `main`, but it belonged on a branch of
its own. Nothing is pushed. Move it to a new branch `drift`. Afterwards:

- `main` ends at `Add the solver`;
- `drift` holds `Add a drift correction` on top of `main`.

Start with `git log --oneline`.
