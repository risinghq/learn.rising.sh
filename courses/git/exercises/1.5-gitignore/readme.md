# Ignore generated files

A `git add .` committed files that your code makes: the plot in `results/` and
Python's cache in `__pycache__/`. The compiler also left `a.out`, which is not
committed yet. Every run changes these files, so they fill `git status` and
every diff.

`data/raw.csv` is different. It is the raw data. Keep it out of git too: it is
large in a real project, and it belongs in the group's data store, not in the
repository.

Make one commit that:

- adds a `.gitignore` that ignores `results/`, `__pycache__/`, `a.out` and
  `data/`;
- removes `results/` and `__pycache__/` from the repository, but leaves the
  files on your disk.

Afterwards `git status` shows nothing to commit, and `fit.py` is still in the
repository.

Start with:

```sh
rising pull git/1.5
cd 1.5-gitignore
git status
```

Run `rising test` to check your work. If you are stuck, `rising hint` prints
hints.
