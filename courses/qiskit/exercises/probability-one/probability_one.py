import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit import Parameter
from qiskit.primitives import StatevectorSampler

sweep = QuantumCircuit(1)
sweep.ry(Parameter("t"), 0)
sweep.measure_all()


def probability_one(angles, shots):
    # TODO: a single StatevectorSampler PUB and expectation_values("Z") on data.meas
    return np.zeros(np.shape(angles))


print(probability_one(np.linspace(0, np.pi, 5), 4000).round(3))
