from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler

paired = QuantumCircuit(3, 2)
paired.x(2)
paired.measure([2, 0], [0, 1])

counts = StatevectorSampler(seed=7).run([paired], shots=256).result()[0].data.c.get_counts()
print(counts)
