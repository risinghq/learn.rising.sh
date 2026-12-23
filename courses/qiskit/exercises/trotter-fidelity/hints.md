# Hints

1. Compute both states from the same initial state and use the inner product.
2. The exact matrix comes from `scipy.linalg.expm` and the approximate state
   from `Statevector.from_instruction`.
3. The form is `abs(np.vdot(___, ___)) ** 2`, with the two states you computed.
