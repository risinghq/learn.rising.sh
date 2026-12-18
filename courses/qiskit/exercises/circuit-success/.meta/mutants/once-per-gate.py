def success(circuit, target):
    p = 1.0
    seen = set()
    for instruction in circuit.data:
        name = instruction.operation.name
        qubits = tuple(circuit.find_bit(q).index for q in instruction.qubits)
        if name not in target or (name, qubits) in seen:
            continue
        seen.add((name, qubits))
        properties = target[name].get(qubits)
        if properties is not None and properties.error is not None:
            p *= 1 - properties.error
    return p
