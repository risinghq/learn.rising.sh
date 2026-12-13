from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector

prepared = QuantumCircuit(3)
prepared.x([0, 1])

print(Statevector(prepared).probabilities().round(2))
