# The Pauli channel of a twirled error

Complete `pauli_probabilities(error)`. It takes the 2×2 matrix of a coherent
error on one qubit and returns the Pauli channel that twirling turns it into: a
dictionary with the probability of each of `"I"`, `"X"`, `"Y"` and `"Z"`. Each
probability is

$$
p_P = |"Tr"(P thin U)|^2 \/ 4
$$

For an over-rotation `RXGate(0.1)` you should get the bit-flip probability of
the lesson, $p_X = sin^2(0.05) = 0.0025$, and the four values always sum to 1.
