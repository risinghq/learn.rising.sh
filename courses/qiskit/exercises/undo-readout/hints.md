# Hints

1. The fraction that reads 1 is `counts.get("1", 0) / sum(counts.values())`. Use
   `get`, since a key that never appeared is missing.
2. Expand the formula: the fraction is `flip0 + p * (1 - flip0 - flip1)`. Solve
   it for `p`.
3. Shot noise can push the estimate below 0 or above 1. Clamp it with
   `min(1.0, max(0.0, estimate))`.
