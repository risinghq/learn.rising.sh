# A merge commit

`main` and `plot` both have commits the other lacks. Merge `plot` into `main`.
Afterwards:

- the last commit of `main` has two parents: the old `main` and `plot`;
- it holds `simulate.py` from `main` and `plot.py` from `plot`.

Start with:

```sh
rising pull git/3.2
cd 3.2-merge-commit
git log --oneline --graph --all
```

Run `rising test` to check your work. If you are stuck, `rising hint` prints
hints.
