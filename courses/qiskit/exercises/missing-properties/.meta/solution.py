def missing_properties(target):
    return sorted(
        (name, qubits)
        for name in target.operation_names
        for qubits, properties in target[name].items()
        if properties is None or properties.error is None or properties.duration is None
    )
