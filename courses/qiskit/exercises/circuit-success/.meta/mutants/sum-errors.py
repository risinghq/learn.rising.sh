def success(circuit, target):
    total = 0.0
    for instruction in circuit.data:
        name = instruction.operation.name
        if name not in target:
            continue
        qubits = tuple(circuit.find_bit(q).index for q in instruction.qubits)
        properties = target[name].get(qubits)
        if properties is not None and properties.error is not None:
            total += properties.error
    return 1 - total
