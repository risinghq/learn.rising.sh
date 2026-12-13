from qiskit import QuantumCircuit

bell = QuantumCircuit(2)
bell.h(0)
bell.cx(1, 0)
bell.measure_all()
