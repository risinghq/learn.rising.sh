# Squash with reset

`Add damping` had two typos, and each fix became its own commit. None of them is
pushed. Turn the last three commits into one commit `Add damping` with
`git reset --soft`. Afterwards:

- `main` has two commits: `Add the oscillator` and `Add damping`;
- `Add damping` holds `oscillator.py` with both typos fixed.

Start with:

```sh
rising pull git/4.1
cd 4.1-squash-with-reset
git log --oneline
```

Run `rising test` to check your work. If you are stuck, `rising hint` prints
hints.
