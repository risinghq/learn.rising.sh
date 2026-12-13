from qiskit import QuantumCircuit

bell_1_3 = QuantumCircuit(5)
# TODO: entangle qubits 1 and 3 and measure them with measure_active()

for_estimator = bell_1_3   # TODO: the same circuit, without measurements
print(bell_1_3.num_clbits, "classical bits")
