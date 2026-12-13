from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler

qc = QuantumCircuit(3, 1)
qc.x([0, 2])
qc.measure_all()

prediction = 4

counts = StatevectorSampler(seed=7).run([qc], shots=256).result()[0].data.meas.get_counts()
print(qc.num_clbits, counts)
