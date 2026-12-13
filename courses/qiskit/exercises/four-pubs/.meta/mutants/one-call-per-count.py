import numpy as np
from qiskit import QuantumCircuit

qubit = QuantumCircuit(1)
qubit.ry(1.0, 0)
qubit.measure_all()
exact_p1 = np.sin(0.5) ** 2


def errors_by_shots(sampler, shots):
    errors = []
    for n in shots:
        r = sampler.run([(qubit, None, n)]).result()[0]
        errors.append(abs(r.data.meas.get_counts().get("1", 0) / n - exact_p1))
    return errors
