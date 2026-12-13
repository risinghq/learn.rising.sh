from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler

anti = QuantumCircuit(2)
anti.h(0)
anti.cx(0, 1)
# TODO: add your gate here
anti.measure_all()

result = StatevectorSampler(seed=7).run([anti], shots=1024).result()
print(result[0].data.meas.get_counts())
