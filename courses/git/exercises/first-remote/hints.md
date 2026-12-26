# Hints: connect to a remote

- A remote is a name and an address, and the address can be a folder. From
  inside `you`, the server is at `../server.git`.
- Adding a remote downloads nothing. After a fetch, compare the branches with
  `git log --oneline --graph --all`.
- A fetch moves `origin/main`, not `main`. Switch to `main` and merge
  `origin/main` into it.
- The first push of a branch takes `-u`, the remote and the branch. `-u` records
  what the branch follows, and `git branch -vv` shows it.
