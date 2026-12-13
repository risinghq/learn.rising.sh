from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorEstimator
from qiskit.quantum_info import SparsePauliOp

from exact_expectation import exact_expectation


def circuit(name):
    qc = QuantumCircuit(3 if name == "ghz" else 2)
    if name == "ry":
        qc.ry(0.7, 0)
        qc.cx(0, 1)
        return qc
    qc.h(0)
    qc.cx(0, 1)
    if name == "ghz":
        qc.cx(1, 2)
    return qc


def by_estimator(qc, obs):
    return float(StatevectorEstimator().run([(qc, obs)]).result()[0].data.evs)


def test_bell_with_zz_xx_and_yy():
    qc = circuit("bell")
    for label in ("ZZ", "XX", "YY", "IZ"):
        obs = SparsePauliOp(label)
        got = round(exact_expectation(qc, obs), 6)
        assert abs(got - by_estimator(qc, obs)) < 1e-6, (
            f"With the Bell state and the observable {label}, `exact_expectation` returns {got}."
        )


def test_three_qubits():
    qc = circuit("ghz")
    for label in ("XXX", "IZZ", "ZIZ"):
        obs = SparsePauliOp(label)
        got = round(exact_expectation(qc, obs), 6)
        assert abs(got - by_estimator(qc, obs)) < 1e-6, (
            f"With a 3-qubit GHZ and the observable {label}, `exact_expectation` returns {got}."
        )


def test_rotated_state():
    qc = circuit("ry")
    for label in ("IZ", "ZZ", "XX"):
        obs = SparsePauliOp(label)
        got = round(exact_expectation(qc, obs), 6)
        assert abs(got - by_estimator(qc, obs)) < 1e-6, (
            f"With an ry(0.7) state and the observable {label}, `exact_expectation` returns {got}."
        )


def test_several_terms():
    qc = circuit("ry")
    obs = SparsePauliOp(["ZZ", "XX", "IZ"], [1.0, 0.5, -2.0])
    got = round(exact_expectation(qc, obs), 6)
    assert abs(got - by_estimator(qc, obs)) < 1e-6, (
        f"With an observable of three terms with coefficients, `exact_expectation` returns {got}."
    )
