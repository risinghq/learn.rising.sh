# Save and load QPY circuits

Write two functions, without touching the disk. `save(circuit)` takes a
`QuantumCircuit` and returns the `bytes` of its QPY file. `load(data)` takes
those `bytes` and returns the `QuantumCircuit` they contain. Careful: `qpy.load`
returns a list of circuits, not a circuit.
