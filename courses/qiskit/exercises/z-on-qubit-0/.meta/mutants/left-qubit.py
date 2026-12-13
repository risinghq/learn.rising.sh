from qiskit.quantum_info import SparsePauliOp


def z_on_qubit_0(n):
    return SparsePauliOp("Z" + "I" * (n - 1))
