import math

from qiskit_ibm_runtime.fake_provider import FakeFez

from decay_while_waiting import decay_probability

BACKEND = FakeFez()


def check(qubit, seconds, expected):
    got = decay_probability(BACKEND, qubit, seconds)
    assert math.isclose(got, expected, rel_tol=1e-3, abs_tol=1e-9), (
        f"For qubit {qubit} and {seconds} s, `decay_probability` returns {got} "
        f"and not {expected:.6f}."
    )


def test_one_t1_leaves_a_third():
    t1 = BACKEND.qubit_properties(1).t1
    check(1, t1, 1 - math.exp(-1))


def test_a_wait_between_runs():
    for qubit in (1, 40):
        t1 = BACKEND.qubit_properties(qubit).t1
        check(qubit, 250e-6, 1 - math.exp(-250e-6 / t1))


def test_no_wait_no_decay():
    check(1, 0, 0)
