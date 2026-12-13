from math import pi

from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector

circuit = QuantumCircuit(2)
circuit.h(0)
circuit.crx(pi / 2, 0, 1)
psi = Statevector(circuit)

prediction = 0.5
print(psi.probabilities().round(2))  # the index is the bit string in binary
