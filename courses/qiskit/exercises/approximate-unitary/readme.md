# Approximate the unitary

At level 3, the unitary with a SWAP in this exercise comes out with 3 `ecr`.
Change `degree` (the `approximation_degree`) so that it comes out with 2 or
fewer. The 0.99 in the lesson left 2 `ecr` with another unitary. It is not
enough for this one. Lower it in small steps: a degree that is too low
approximates so much that the circuit stops resembling the unitary. Its average
gate fidelity must stay above 0.9.
