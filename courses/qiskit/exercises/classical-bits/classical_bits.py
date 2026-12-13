from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler

qc = QuantumCircuit(3, 1)
qc.x([0, 2])
qc.measure_all()

prediction = None   # TODO: your bet: how many classical bits does qc have after measure_all()?

counts = StatevectorSampler(seed=7).run([qc], shots=256).result()[0].data.meas.get_counts()
# check it with print(qc.num_clbits) and print(counts)
