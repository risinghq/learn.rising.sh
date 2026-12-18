from qiskit.quantum_info import SparsePauliOp


def commutator(a, b):
    # TODO: return A B - B A, simplified
    return a @ b


print(commutator(SparsePauliOp("X"), SparsePauliOp("Y")))
