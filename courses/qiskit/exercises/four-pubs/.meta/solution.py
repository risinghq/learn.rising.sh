import numpy as np
from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler

qubit = QuantumCircuit(1)
qubit.ry(1.0, 0)
qubit.measure_all()
exact_p1 = np.sin(0.5) ** 2


def errors_by_shots(sampler, shots):
    pubs = [(qubit, None, n) for n in shots]
    result = sampler.run(pubs).result()
    return [abs(r.data.meas.get_counts().get("1", 0) / r.data.meas.num_shots - exact_p1) for r in result]


errors = errors_by_shots(StatevectorSampler(seed=11), [100, 1000, 10_000, 100_000])
print([round(float(e), 4) for e in errors])
