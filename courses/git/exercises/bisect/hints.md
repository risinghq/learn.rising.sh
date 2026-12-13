# Hints: bisect

- `git bisect start`, then `git bisect bad` and `git bisect good HASH`.
- `git bisect run python3 simulate.py` runs the search for you, because the
  script already exits with 0 when all is well and with 1 when it fails.
- Count how many steps git needed for 40 commits. Compare with log2(40).
- Always finish with `git bisect reset`.
- In git's source, `find_bisection` in `bisect.c` picks the commit that splits
  the range into two halves.
