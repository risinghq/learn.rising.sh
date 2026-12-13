# Hints

1. Each precision value is one job, however many PUBs it has.
2. A dictionary from precision to a list of names groups them and remembers the
   order of appearance.
3. `groups.setdefault(precision, []).append(name)` and, at the end,
   `list(groups.values())`.
