# Hints

1. Each module does one thing: `circuit` builds, `quantum_info` computes the
   state, `transpiler` adapts the circuit.
2. `generate_preset_pass_manager` takes `basis_gates` and `coupling_map`, and
   its `run` method transpiles the circuit.
3. `Statevector(qc)` is the state of the circuit, and it has a method that
   returns its probabilities as a dictionary; `append` takes the gate and the
   list of qubits.
