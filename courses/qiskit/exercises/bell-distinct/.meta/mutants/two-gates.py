from qiskit import QuantumCircuit

anti = QuantumCircuit(2)
anti.h(0)
anti.cx(0, 1)
anti.x(0)
anti.z(0)
anti.measure_all()
