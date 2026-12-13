import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit import Parameter
from qiskit.primitives import StatevectorSampler

sweep = QuantumCircuit(1)
sweep.ry(Parameter("t"), 0)
sweep.measure_all()


def probability_one(angles, shots):
    pub = (sweep, np.asarray(angles)[..., None])
    data = StatevectorSampler(seed=2).run([pub], shots=shots).result()[0].data
    return (1 - data.meas.expectation_values("Z")) / 2


print(probability_one(np.linspace(0, np.pi, 5), 4000).round(3))
