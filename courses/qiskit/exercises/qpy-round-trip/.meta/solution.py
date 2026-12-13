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
    file = io.BytesIO()
    qpy.dump(circuit, file)
    return file.getvalue()


def load(data):
    return qpy.load(io.BytesIO(data))[0]


print(load(save(sample)) == sample)
