import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit import Parameter
from qiskit.primitives.containers.sampler_pub import SamplerPub

from pub_runs import runs


def count(shape, shots):
    qc = QuantumCircuit(1)
    qc.rx(Parameter("theta"), 0)
    pub = SamplerPub.coerce((qc, np.zeros(shape)), shots=shots)
    return runs(pub)


def test_four_circuits_times_2000_shots():
    got = count((4, 1), 2000)
    assert got == 8000, f"With shape = (4, 1) and shots = 2000, runs returns {got}."


def test_two_dimensions():
    got = count((2, 3), 100)
    assert got == 600, f"With shape = (2, 3) and shots = 100, runs returns {got}."
