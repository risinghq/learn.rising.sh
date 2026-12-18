# Measure idle time

Write `idle_fractions(circuit, target)` for a circuit that `PadDelay` has
already padded, so every wait is a `delay` whose `duration` is in units of `dt`.
Return a dictionary from each physical qubit that runs at least one instruction
other than `delay` or `barrier` to the fraction of the circuit's duration it
spends in `delay`. Leave out qubits that only wait: on a 127-qubit chip, those
are most of them.
