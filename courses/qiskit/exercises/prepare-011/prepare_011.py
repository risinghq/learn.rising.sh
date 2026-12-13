from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector

prepared = QuantumCircuit(3)
prepared.x(2)   # TODO: on which qubits does the X go?

print(Statevector(prepared).probabilities().round(2))
