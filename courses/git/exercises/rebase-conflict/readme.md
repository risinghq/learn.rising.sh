# Resolve conflicts during a rebase

The branch `tuning` has three commits. The first halves the time step, the
second doubles the number of steps, and the third prints the energy. Meanwhile,
`main` gained a comment with the units on those same two lines.

Rebase `tuning` onto `main`. The rebase stops more than once. Afterwards:

- `tuning` holds its three commits, with the same messages, on top of `main`;
- `settings.py` has the values from `tuning` and the comments from `main`;
- each commit still makes only its own change: after the first one, `steps` is
  still 1000;
- `main` has not moved.
