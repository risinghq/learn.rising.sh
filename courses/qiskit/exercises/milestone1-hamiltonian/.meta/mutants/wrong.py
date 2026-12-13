from qiskit.quantum_info import SparsePauliOp


def hamiltonian(J, h):
    return SparsePauliOp.from_list([("II", 0)])
