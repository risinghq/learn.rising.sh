from qiskit import QuantumCircuit

bell_1_3 = QuantumCircuit(5)
bell_1_3.h(1)
bell_1_3.cx(1, 3)
bell_1_3.measure_active()

for_estimator = bell_1_3.remove_final_measurements(inplace=False)
print(bell_1_3.num_clbits, "classical bits")
