# One Numerov step

In `numerov_step.py`, write
`numerov_step(psi_prev, psi_now, k2_prev, k2_now, k2_next, h)`.

The wave function obeys `psi'' = -k2(x) * psi`. The Numerov method steps it
forward on a grid of spacing `h`. Let `c = h * h / 12`. Then the next value
solves

`(1 + c * k2_next) * psi_next = 2 * (1 - 5 * c * k2_now) * psi_now - (1 + c * k2_prev) * psi_prev`

The three `k2` values belong to the three grid points: before, at and after the
point you stand on. Return `psi_next`.
