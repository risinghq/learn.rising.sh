# Fix the Bell CNOT

Fix `bell()`. The model wrote the CNOT with control and target swapped. The
function must return a two-qubit circuit that prepares
$(|00\rangle+|11\rangle)/\sqrt2$.
