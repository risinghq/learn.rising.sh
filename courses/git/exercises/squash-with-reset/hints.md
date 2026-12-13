# Hints: squash with reset

- `git reset --soft COMMIT` moves the branch to `COMMIT` and leaves the index
  and the files as they are.
- Count back from `HEAD` to `Add the oscillator`: that is the commit to move to.
- Then one `git commit` records the final version under the message the readme
  asks for.
- `git reset --hard ORIG_HEAD` undoes the reset if you want to start again.
