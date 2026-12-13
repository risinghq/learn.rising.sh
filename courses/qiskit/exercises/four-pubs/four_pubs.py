import numpy as np
from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler

qubit = QuantumCircuit(1)
qubit.ry(1.0, 0)
qubit.measure_all()
exact_p1 = np.sin(0.5) ** 2


def errors_by_shots(sampler, shots):
    pubs = []   # TODO: one PUB (qubit, None, n) for each number of shots n
    errors = []   # TODO: |estimated P(1) - exact_p1| of each PUB, with get_counts()
    return errors


errors = errors_by_shots(StatevectorSampler(seed=11), [100, 1000, 10_000, 100_000])
print([round(float(e), 4) for e in errors])
