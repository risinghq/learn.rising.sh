from qiskit.quantum_info import Operator, Pauli

A = Operator(Pauli("X"))
B = Operator(Pauli("Z"))
result = A.compose(B)

order = ""  # TODO: "XZ" or "ZX": is result the product X·Z or Z·X?
# check it with print(result.data)
