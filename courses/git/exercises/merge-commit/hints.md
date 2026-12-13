# Hints: a merge commit

- Run `git merge plot` while you are on `main`.
- The branches changed different files, so git merges them without a conflict
  and opens an editor for the message. `--no-edit` keeps the default message.
- `git cat-file -p HEAD` shows the two `parent` lines.
