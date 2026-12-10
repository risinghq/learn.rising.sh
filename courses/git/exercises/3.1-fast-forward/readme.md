# Fast-forward

The branch `units` has two commits on top of `main`, and `main` has nothing new.
Merge `units` into `main`. Afterwards:

- `main` points at the last commit of `units`;
- `main` has no merge commit.

Start with:

```sh
rising pull git/3.1
cd 3.1-fast-forward
git log --oneline --graph --all
```

Run `rising test` to check your work. If you are stuck, `rising hint` prints
hints.
