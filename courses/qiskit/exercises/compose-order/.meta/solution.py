from qiskit.quantum_info import Operator, Pauli

A = Operator(Pauli("X"))
B = Operator(Pauli("Z"))
result = A.compose(B)

order = "ZX"
print(result.data)
