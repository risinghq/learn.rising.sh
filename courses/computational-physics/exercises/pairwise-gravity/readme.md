# The pull of every body

In `pairwise_gravity.py`, write `accelerations(positions, masses)`. `positions`
is a NumPy array of shape `(N, 2)` and `masses` an array of shape `(N,)`. Return
an array of shape `(N, 2)` whose row `i` is the acceleration of body `i` with
$G = 1$:

$$
arrow(a)_i = sum_(j != i) m_j (arrow(r)_j - arrow(r)_i)/(| arrow(r)_j - arrow(r)_i |^3)
$$

A body does not pull on itself: the $j = i$ term divides zero by zero.
