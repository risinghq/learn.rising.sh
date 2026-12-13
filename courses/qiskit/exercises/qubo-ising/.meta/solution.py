import ast

from qiskit.quantum_info import SparsePauliOp


def qubo_to_ising(qubo, n):
    constant = 0.0
    weights = {}
    for key, coefficient in qubo.items():
        qubits = ast.literal_eval(key)
        if len(qubits) == 0:
            constant += coefficient
        elif len(qubits) == 1:
            (i,) = qubits
            constant += coefficient / 2
            weights[(i,)] = weights.get((i,), 0) - coefficient / 2
        else:
            i, j = qubits
            constant += coefficient / 4
            weights[(i,)] = weights.get((i,), 0) - coefficient / 4
            weights[(j,)] = weights.get((j,), 0) - coefficient / 4
            weights[(i, j)] = weights.get((i, j), 0) + coefficient / 4
    terms = [("Z" * len(q), list(q), float(weight)) for q, weight in weights.items()]
    hamiltonian = SparsePauliOp.from_sparse_list(terms or [("I", [0], 0.0)], num_qubits=n)
    return hamiltonian, constant
