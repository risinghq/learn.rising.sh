# Hints

1. Ideally a GHZ state gives only all zeros or all ones. Everything else is
   noise.
2. `counts` is a dictionary `{bit string: times}`. `get` with a default of 0
   avoids errors if a string does not appear.
3. Add `counts.get("00000", 0)` and `counts.get("11111", 0)`.
