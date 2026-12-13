def best_t1(backend):
    candidate = max(
        range(backend.num_qubits),
        key=lambda qubit: backend.qubit_properties(qubit).t1,
    )
    # TODO: return the index of the qubit with the largest T1
    return 0
