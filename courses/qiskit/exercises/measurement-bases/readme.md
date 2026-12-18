# Measurement bases

Write `measurement_bases(observable)`, which returns the settings a Sampler
needs to measure every term of a `SparsePauliOp`: one string per group of
qubit-wise commuting terms. Each string has the length of the labels. At each
position it holds the letter that the group's terms put there, or `Z` where no
term of the group acts.
