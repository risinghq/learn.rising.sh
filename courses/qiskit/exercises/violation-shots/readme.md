# Plan a CHSH experiment

Write `violation_shots(correlators, sigmas)`. `correlators` holds the four
expected values in the order $"ZZ"$, $"ZX"$, $"XZ"$, $"XX"$. Return the total
number of shots that puts $abs(S)$ at least `sigmas` standard errors past the
classical bound of 2.

1. $S = "ZZ" - "ZX" + "XZ" + "XX"$.
2. With $N$ shots in its basis, a correlator $E$ has variance $(1 - E^2) \/ N$.
3. Give each of the four bases the same $N$, rounded up to a whole shot.
4. Return `None` when $abs(S) <= 2$: no number of shots shows a violation.

`violation_shots([0.62, -0.62, 0.62, 0.62], 5)` returns 1072.
