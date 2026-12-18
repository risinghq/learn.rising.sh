# Hints

1. Compute `c = h * h / 12` first.
2. The left side has `k2_next`, the right side has `k2_now` and `k2_prev`. Do
   not use one `k2` for all three.
3. Divide by `1 + c * k2_next` last.
