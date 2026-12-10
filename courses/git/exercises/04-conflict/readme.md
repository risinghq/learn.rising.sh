# A conflict you have to understand

Two people changed `constants.py` at the same time:

- On `codata-2018`, one of them put in the exact CODATA 2018 values.
- On `main`, the other documented each constant and added `G`.

Merge `codata-2018` into `main` with `git merge`. The result must keep both
intentions: the CODATA 2018 values, the comments from `main` and the constant
`G`.

Start with:

```sh
rising pull git/04
cd 04-conflict
```

Run `rising test` to check your work. If you are stuck, `rising hint` prints
hints.
