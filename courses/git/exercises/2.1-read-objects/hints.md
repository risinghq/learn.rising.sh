# Hints: read the objects

- `git cat-file -p HEAD` prints the commit. Its first line names its tree.
- `git cat-file -p` on a tree prints one line per entry: mode, type, hash and
  name. A folder is an entry of type `tree`.
- The commit's `parent` line leads to the commit before it.
