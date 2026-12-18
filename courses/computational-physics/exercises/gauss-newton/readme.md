# One Gauss–Newton step

In `gauss_newton.py`, write `gauss_newton_step(t, y, a, k)`.

The model is `a * exp(-k * t)`. `t` and `y` are 1-D arrays of the data. `a` and
`k` are the current guesses.

Linearise the model around `(a, k)` and return the improved pair `(a, k)` after
one step. Build the residual `r = y - model` and the Jacobian `J` of the model
with respect to `a` and `k`. Solve `(J.T @ J) d = J.T @ r` and add `d` to the
guesses.
