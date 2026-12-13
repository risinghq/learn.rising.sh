# Hints: squash with reset

- `git reset --soft COMMIT` moves the branch to `COMMIT` and leaves the index
  and the files as they are.
- Move back to `Add the oscillator`: that is `HEAD~3`.
- Then `git commit -m "Add damping"` commits the final version.
- `git reset --hard ORIG_HEAD` undoes the reset if you want to start again.
