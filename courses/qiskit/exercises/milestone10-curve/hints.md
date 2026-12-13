# Hints

1. A step count works if the whole curve stays close to the exact one and the
   circuit fits on the hardware.
2. In the loop of `evaluate`, compare `exact` with the ⟨M⟩ of the Trotter
   circuit of `k` steps and keep the maximum.
3. The forms are `error = max(error, abs(exact - ___))` and
   `if error < 0.02 and depth <= ___: return steps`.
