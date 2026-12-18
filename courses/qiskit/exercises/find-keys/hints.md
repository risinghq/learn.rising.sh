# Hints

1. `enumerate(text.splitlines(), start=1)` gives each line with its number.
2. `[A-Za-z0-9_-]{44}` finds 44 valid characters in a row.
3. That pattern also matches inside a longer run. `(?<!...)` and `(?!...)` check
   that no valid character comes before or after.
