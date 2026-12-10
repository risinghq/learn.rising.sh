# Hints: share work through a remote

- `git status` says your `main` is only ahead. It compares with `origin/main` as
  of your last fetch. Run `git fetch` and look again with
  `git log --oneline --graph --all`.
- `git push` refuses a branch when the server has commits you do not have.
  `git pull --rebase` is `git fetch` followed by `git rebase` onto the upstream
  branch.
- On `fit`, take Grace's commit first. Then rebase onto `main`.
- Rebasing a published branch rewrites it, so a plain push is refused. Use
  `git push --force-with-lease`. It refuses when the server's branch moved since
  your last fetch. `--force` overwrites whatever is there, Grace's commits
  included.
- `git -C ../server.git log --oneline --all` shows what the server holds.
