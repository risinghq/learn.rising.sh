# The energy of the system

In `system_energy.py`, write `energy(positions, velocities, masses)`.
`positions` and `velocities` are NumPy arrays of shape `(N, 2)` and `masses` an
array of shape `(N,)`. Return the total energy with $G = 1$ as a float:

$$E = \sum_i \tfrac12 m_i v_i^2 - \sum_{i < j} \frac{m_i m_j}{r_{ij}}$$

The potential sum counts each pair once.
