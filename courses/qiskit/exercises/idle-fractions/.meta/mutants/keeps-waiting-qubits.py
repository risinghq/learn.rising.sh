def idle_fractions(circuit, target):
    total = circuit.estimate_duration(target, unit="dt")
    idle = {}
    for instruction in circuit.data:
        if instruction.operation.name == "delay":
            for qubit in instruction.qubits:
                q = circuit.find_bit(qubit).index
                idle[q] = idle.get(q, 0) + instruction.operation.duration
    return {q: idle[q] / total for q in sorted(idle)}
