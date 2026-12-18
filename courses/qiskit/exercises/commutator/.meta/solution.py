from qiskit.quantum_info import SparsePauliOp


def commutator(a, b):
    return (a @ b - b @ a).simplify()


print(commutator(SparsePauliOp("X"), SparsePauliOp("Y")))
