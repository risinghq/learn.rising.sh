# Hints

1. A run of $r$ steps holds $2 (n - 1) r$ CZ. All of them succeed with
   probability `(1 - cz_error) ** (2 * (n - 1) * r)`.
2. The run is right only when the gates succeed and the Trotter state is right,
   so multiply the two success probabilities.
3. `trotter[0]` belongs to one step, so the answer is the index of the smallest
   error plus 1.
