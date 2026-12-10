# Hints: tag a release

- `git tag -a NAME -m "MESSAGE" COMMIT` creates an annotated tag on `COMMIT`.
  Without `COMMIT`, it tags `HEAD`.
- An annotated tag is an object of its own. `git cat-file -t paper-2026` prints
  `tag`.
- `git tag -d paper-2026` deletes a wrong tag, so you can try again.
