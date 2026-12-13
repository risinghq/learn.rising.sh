from qiskit import QuantumCircuit

qc = QuantumCircuit(3)
qc.h(0)
qc.x(1)
qc.cx(0, 1)
qc.z(2)
qc.h(1)

prediction = 5
