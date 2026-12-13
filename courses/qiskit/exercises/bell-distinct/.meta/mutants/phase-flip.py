from qiskit import QuantumCircuit

anti = QuantumCircuit(2)
anti.h(0)
anti.cx(0, 1)
anti.z(1)
anti.measure_all()
