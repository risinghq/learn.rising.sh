def properties(backend):
    measure = backend.target["measure"][(0,)].duration
    cz = backend.target["cz"][(0, 1)].duration
    return {
        "qubits": backend.num_qubits,
        "family": backend.processor_type["family"],
        "ratio": measure / cz,
    }
