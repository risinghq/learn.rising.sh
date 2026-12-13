# Replace SWAP with three CX

Change `SwapToCx` so that it replaces each `swap` with three `cx`: (0, 1),
(1, 0) and (0, 1), on the two qubits of the mini DAG `reg`. The check requires
the same operator and no `swap`.
