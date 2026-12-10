# Hints: split an afternoon into commits

- `git add -p` shows the changes one hunk at a time. `y` stages a hunk, `n`
  skips it, and `?` lists the other keys.
- The fix and the print are in the same hunk. `s` splits a hunk where an
  unchanged line separates two changes.
- `git diff --staged` shows what the next commit will contain. `git diff` shows
  what stays out.
- Staged too much? `git restore --staged -p simulate.py` unstages part of the
  file, and the change stays in the working tree.
- `git add .` and `git commit -a` take everything, the print and the notes too.
