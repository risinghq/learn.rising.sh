# Hints: restore a file from an old commit

- `git restore --source COMMIT FILE` writes `FILE` as it was in `COMMIT`.
- The version you want is in the commit before the refactor: `COMMIT~1`, or
  `Add spectrum.py` by its hash.
- `git diff` shows what changed. Then `git commit -am "..."`.
