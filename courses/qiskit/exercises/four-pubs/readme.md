# Error by number of shots

Write `errors_by_shots(sampler, shots)`: `sampler` is a Sampler primitive and
`shots` is a list of shot counts. Estimate $P ( 1 )$ of the circuit `qubit` with
**a single call to `run`**, using one PUB `(qubit, None, n)` for each count `n`
in `shots`. Return the list of absolute differences between each estimated $P (
1 )$ and `exact_p1`, in the same order. Careful: in a PUB the shots are the
third element of the tuple.
