# Schedule of an ISA circuit

Write `schedule(isa, backend)`. It returns `(name, qubits, start, duration)` for
each instruction, using `isa.op_start_times`. A `delay` takes its duration from
`op.duration`. Every other operation takes it from `backend.target`.
