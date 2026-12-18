def missing_properties(target):
    return sorted(
        (name, qubits)
        for name in target.operation_names
        for qubits, properties in target[name].items()
        if not (properties and properties.error and properties.duration)
    )
