# Contribute from a fork

Three repositories stand in for GitHub and your laptop:

- `project.git` is the original. In real life you could not push to it.
- `fork.git` is your fork of it. The original has gained two commits since.
- `you` is your clone of the fork. Its only remote is `origin`, the fork.

The project asks every contributor to add a file to `contributors/`. Prepare
that change:

- Add the original as the remote `upstream`.
- Bring `main` up to the original's `main`, in your clone and in your fork.
- On a new branch `add-me` from that `main`, commit one new file,
  `contributors/<your name>.txt`.
- Push `add-me` to your fork. Leave the original as it is.
