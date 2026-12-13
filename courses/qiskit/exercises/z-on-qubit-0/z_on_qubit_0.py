from qiskit.quantum_info import SparsePauliOp


def z_on_qubit_0(n):
    # TODO: return Z on qubit 0 of an n-qubit system
    return SparsePauliOp("Z" * n)
