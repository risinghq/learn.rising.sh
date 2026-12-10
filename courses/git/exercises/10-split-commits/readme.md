# Split an afternoon into commits

You worked all afternoon without committing. `git diff` shows three changes in
`simulate.py`:

- The potential energy had the wrong sign. You fixed it.
- You added `period()`, the analytic period of the oscillator.
- You added a `print` to debug `step()`.

`notes.txt` is your scratch file.

Turn the afternoon into two commits on `main`:

1. `Fix the sign of the potential energy`, with only the fix.
2. `Add the analytic period`, with only `period()`.

The debug print and `notes.txt` stay out of both commits.

Start with:

```sh
rising pull git/10
cd 10-split-commits
```

Run `rising test` to check your work. If you are stuck, `rising hint` prints
hints.
