# One Yoshida step

In `yoshida_step.py`, write `yoshida_step(leapfrog, state, dt)`.

`leapfrog(state, dt)` advances `state` by `dt` and returns the new state. Build
a fourth-order step from three calls of it, with sizes `W1 * dt`, `W0 * dt` and
`W1 * dt`, in that order. The weights are

- `W1 = 1 / (2 - 2 ** (1 / 3))`
- `W0 = -2 ** (1 / 3) / (2 - 2 ** (1 / 3))`

Return the final state.
