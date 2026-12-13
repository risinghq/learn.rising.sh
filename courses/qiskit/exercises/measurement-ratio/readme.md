# Measurement ratio

Write `properties(backend)`: it returns a dictionary with `qubits`, `family`
(the processor family, from `backend.processor_type`) and `ratio`, the duration
of a measurement divided by the duration of a `cz`.
