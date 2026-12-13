# Hints

1. A larger error on each CNOT accumulates more difference the more layers there
   are.
2. Only change the value of `p_cx`; the rest of the code already simulates and
   compares.
3. Raise `p_cx` in steps and look at what it prints, until the third value of
   your model exceeds the backend's.
