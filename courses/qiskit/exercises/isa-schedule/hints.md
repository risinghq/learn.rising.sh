# Hints

1. Walk `zip(isa.data, isa.op_start_times)` and get the name from
   `inst.operation`.
2. Convert the instruction's qubits to indices with `isa.find_bit(qubit).index`.
3. For the target, divide the duration in seconds by `backend.dt`.
