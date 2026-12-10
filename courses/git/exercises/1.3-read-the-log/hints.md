# Hints: read the log

- `git log` takes a path after `--`, and then lists only the commits that
  changed that path.
- `git show --stat <commit>` lists the files a commit changed. `--name-only`
  lists only their names.
- `git log --oneline` prints one line per commit, which makes them easy to
  count. `wc -l` counts lines.
