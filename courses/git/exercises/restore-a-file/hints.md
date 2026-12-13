# Hints: restore a file from an old commit

- `git restore --source COMMIT FILE` writes `FILE` as it was in `COMMIT`.
- `git log --oneline -- spectrum.py` lists the commits that changed the file.
  You want the version just before the refactor.
- `git diff` shows what changed. Then commit it.
