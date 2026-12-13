from qiskit import QuantumCircuit

paired = QuantumCircuit(3, 2)
paired.x(2)
paired.measure([2, 0], [1, 0])
