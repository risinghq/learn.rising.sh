# Hints: which version made this result

- `git show -s COMMIT` prints the commit and its message.
- `git tag --contains COMMIT` lists the tags whose history holds `COMMIT`.
- `git describe COMMIT` prints the nearest tag before `COMMIT`, then how many
  commits came after it, then `g` and the hash.
