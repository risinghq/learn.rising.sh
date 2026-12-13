from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler


def ghz(n):
    qc = QuantumCircuit(n)
    # TODO: your code here
    qc.measure_all()
    return qc


result = StatevectorSampler(seed=7).run([ghz(3)], shots=1024).result()
print(result[0].data.meas.get_counts())
