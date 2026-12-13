from qiskit.quantum_info import SparsePauliOp


def observable_summary(terms):
    obs = SparsePauliOp.from_sparse_list(terms, num_qubits=100)
    return (obs.num_qubits, len({label for label, _, _ in terms}))
