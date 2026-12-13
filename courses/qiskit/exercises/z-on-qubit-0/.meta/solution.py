from qiskit.quantum_info import SparsePauliOp


def z_on_qubit_0(n):
    return SparsePauliOp("I" * (n - 1) + "Z")
