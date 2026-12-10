# Move a commit to a new branch

You committed `Add a drift correction` on `main`, but it belonged on a branch of
its own. Nothing is pushed. Move it to a new branch `drift`. Afterwards:

- `main` ends at `Add the solver`;
- `drift` holds `Add a drift correction` on top of `main`.

Start with:

```sh
rising pull git/4.2
cd 4.2-move-a-commit
git log --oneline
```

Run `rising test` to check your work. If you are stuck, `rising hint` prints
hints.
