import numpy as np
from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorEstimator

from magnetization import magnetization


def value(circuit, observable):
    return float(StatevectorEstimator().run([(circuit, observable)]).result()[0].data.evs)


def all_up(n):
    return QuantumCircuit(n)


def one_flipped(n):
    qc = QuantumCircuit(n)
    qc.x(0)
    return qc


def all_plus(n):
    qc = QuantumCircuit(n)
    qc.h(range(n))
    return qc


def test_z_axis_is_1_when_all_up_and_half_with_one_flipped():
    op = magnetization(4)
    assert op.num_qubits == 4 and len(op) == 4, (
        "For n = 4 the observable must be a sum of 4 single-qubit terms."
    )
    up, flipped = value(all_up(4), op), value(one_flipped(4), op)
    assert np.isclose(up, 1) and np.isclose(flipped, 0.5), (
        f"M_Z is {up:.2f} with all in |0⟩ and {flipped:.2f} with one flipped; expected 1 and 0.5."
    )


def test_x_axis_is_1_on_plus_and_z_is_0():
    plus = all_plus(4)
    mx, mz = value(plus, magnetization(4, "X")), value(plus, magnetization(4, "Z"))
    assert np.isclose(mx, 1) and np.isclose(mz, 0), (
        f"On |+⟩⁴, M_X is {mx:.2f} and M_Z is {mz:.2f}; expected 1 and 0."
    )


def test_other_sizes():
    for n in (1, 3, 6):
        op = magnetization(n)
        assert op.num_qubits == n, f"With n = {n} the observable has {op.num_qubits} qubits."
        up, flipped = value(all_up(n), op), value(one_flipped(n), op)
        assert np.isclose(up, 1) and np.isclose(flipped, 1 - 2 / n), (
            f"With n = {n}, the observable is {round(up, 2)} with all in |0⟩ and {round(flipped, 2)} with the first spin flipped."
        )


def test_default_axis_is_z():
    got = value(one_flipped(4), magnetization(4))
    assert np.isclose(got, 0.5), (
        f"Without an axis and with n = 4, the observable is {round(got, 2)} with the first spin flipped."
    )
