# Probability of measuring 1

Write `probability_one(angles, shots)`: `angles` is a NumPy array of any shape
and `shots` is an integer. Return an array with the shape of `angles` holding
the probability of measuring 1 after $R_y ( theta )$ on one qubit. Use **a
single PUB** of `StatevectorSampler` and no `get_counts`: use
`expectation_values("Z")` of the `BitArray` and $P ( 1 ) = ( 1 - chevron.l Z
chevron.r ) / 2$. Careful: parameter values need a last axis of size 1, so
`angles` of shape `(2, 3)` is passed as `(2, 3, 1)`.
