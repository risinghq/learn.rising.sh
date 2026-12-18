# Estimate the success of a circuit

Write `success(circuit, target)` for a transpiled circuit. Multiply $1 - e$ over
every instruction in the circuit, where $e$ is the error that `target` lists for
that instruction on those physical qubits. Skip an instruction when the `Target`
has no properties for it or its error is `None`, as with a `barrier`.
