# Hints

1. Compute the mean once.
2. The top sum stops `lag` places before the end, so `x[t + lag]` exists. It
   does not wrap.
3. The bottom sum runs over the whole series and does not depend on `lag`.
