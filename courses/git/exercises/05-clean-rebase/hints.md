# Hints: rebase and a clean history

- `git rebase -i main` opens the list of commits. Change `pick` to `squash` or
  `fixup`.
- Another route: `git reset --soft main` and a single `git commit`. Work out why
  it works: what does `--soft` move, and what does it leave alone?
- Before you start, write down the hash of `rk4`. If something goes wrong,
  `git reset --hard THAT_HASH` takes you back to the start. The reflog keeps it
  too.
- If `rk4` were already on GitHub, you would then need
  `git push --force-with-lease`. Why `--force-with-lease` and not `--force`?
