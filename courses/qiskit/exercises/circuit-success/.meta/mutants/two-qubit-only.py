def success(circuit, target):
    p = 1.0
    for instruction in circuit.data:
        name = instruction.operation.name
        if name not in target or len(instruction.qubits) != 2:
            continue
        qubits = tuple(circuit.find_bit(q).index for q in instruction.qubits)
        properties = target[name].get(qubits)
        if properties is not None and properties.error is not None:
            p *= 1 - properties.error
    return p
