# The PEC weights

A one-qubit depolarizing channel multiplies each Pauli ($X$, $Y$, $Z$) by
$1-\lambda$ and leaves $I$ unchanged. To invert it, PEC writes the inverse as a
combination of inserting $I$ (weight $a$) or a Pauli $X$, $Y$ or $Z$ (weight $b$
each). Write `pec_weights(lam)`. It takes $\lambda$ and returns `(a, b)` with
$a + 3b = 1$ (the identity is kept) and $a - b = \frac{1}{1-\lambda}$ (it
cancels the Pauli factor). One weight comes out negative, which is why you have
to sample. For example, with $\lambda = 0.05$ the overhead per gate
$\gamma = |a| + 3|b|$ is 1.0789.
