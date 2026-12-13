from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler

bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
bell.measure_all()

result = StatevectorSampler(seed=7).run([bell], shots=1024).result()
print(result[0].data.meas.get_counts())
