# A branch by hand

A branch is a file that holds a commit hash. Create the branch `paper` at the
commit `Add the figure script` with `git update-ref`, without `git branch` or
`git switch`. Afterwards:

- `paper` points at `Add the figure script`;
- you are still on `main`, and `main` has not moved.

Start with:

```sh
rising pull git/2.3
cd 2.3-branch-by-hand
git log --oneline
```

Run `rising test` to check your work. If you are stuck, `rising hint` prints
hints.
