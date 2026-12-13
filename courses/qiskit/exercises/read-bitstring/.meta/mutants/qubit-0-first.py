from qiskit import QuantumCircuit

circuit = QuantumCircuit(3)
circuit.x([0, 1])
circuit.measure_all()

prediction = "110"
