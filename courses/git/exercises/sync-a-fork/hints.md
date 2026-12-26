# Hints: contribute from a fork

- Your clone needs two remotes. `git remote -v` lists the one it has. From
  inside `you`, the original is at `../project.git`.
- Fetch from `upstream` by name, then move your `main` to `upstream/main`. It is
  a fast-forward, because you never committed to `main`.
- Your fork does not follow the original by itself. Push `main` to `origin`.
- Create the branch after `main` is up to date.
  `git log --oneline --graph --all` should show one straight line that ends in
  `add-me`.
