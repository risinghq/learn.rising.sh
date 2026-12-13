import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit import Parameter
from qiskit.primitives import StatevectorEstimator
from qiskit.quantum_info import SparsePauliOp

from set_precision import precision, worst_error


def sampling_error(precision):
    circuit = QuantumCircuit(2)
    circuit.ry(Parameter("theta"), 0)
    circuit.h(0)
    circuit.cx(0, 1)
    observable = SparsePauliOp(["II", "XX", "YY", "ZZ"], coeffs=[1, 1, -1, 1])
    values = [[0], [np.pi / 6], [np.pi / 2]]
    exact = StatevectorEstimator().run([(circuit, observable, values)]).result()[0].data.evs
    noisy = StatevectorEstimator(seed=1).run([(circuit, observable, values)], precision=precision).result()[0].data.evs
    return float(np.abs(noisy - exact).max())


def test_worst_error_is_below_0_02():
    assert worst_error < 0.02, f"The worst error is {worst_error:.4f}. Lower `precision`: ask for less statistical error."


def test_still_noisy():
    assert worst_error > 0, f"With precision = {precision}, `worst_error` is {worst_error}: there is no sampling noise left."


def test_error_comes_from_the_estimator():
    error = sampling_error(precision)
    assert 0 < error < 0.02, f"With precision = {precision}, the Estimator's worst error is {error:.4f}."
