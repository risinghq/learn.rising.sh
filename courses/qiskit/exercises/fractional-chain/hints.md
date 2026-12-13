# Hints

1. Each step has a link phase and a local-field phase. The odd links start at
   qubit 1.
2. In `chain`, replace the `pass` with two loops of `rzz`. In `transpile_chain`,
   add the two gates to `base` only if `fractional`.
3. The shapes are `for q in range(___, n - 1, 2): qc.rzz(2 * J * dt, q, q + 1)`
   and `base = [...] + (["rx", "rzz"] if ___ else [])`.
