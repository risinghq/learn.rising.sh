from qiskit.quantum_info import SparsePauliOp


def labels(terms, n):
    obs = SparsePauliOp.from_sparse_list(terms, num_qubits=n)
    return {label: float(coeff.real) for label, coeff in zip(obs.paulis.to_labels(), obs.coeffs)}
