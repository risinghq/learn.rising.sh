def idle_fractions(circuit, target):
    total = circuit.estimate_duration(target, unit="dt")
    idle = {}
    busy = set()
    for instruction in circuit.data:
        qubits = [circuit.find_bit(q).index for q in instruction.qubits]
        name = instruction.operation.name
        if name == "delay":
            for q in qubits:
                idle[q] = idle.get(q, 0) + instruction.operation.duration
        elif name != "barrier":
            busy.update(qubits)
    return {q: idle.get(q, 0) / total for q in sorted(busy)}
