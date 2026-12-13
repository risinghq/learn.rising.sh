import io

from qiskit import QuantumCircuit, qpy
from qiskit.circuit import Parameter

theta = Parameter("θ")
sample = QuantumCircuit(1, 1)
sample.rx(theta, 0)
sample.measure(0, 0)
with sample.if_test((sample.clbits[0], 1)):
    sample.x(0)


def save(circuit):
    # TODO: return the bytes of the circuit in QPY format
    return b""


def load(data):
    # TODO: return the circuit those bytes contain
    return None


print(load(save(sample)) == sample)
