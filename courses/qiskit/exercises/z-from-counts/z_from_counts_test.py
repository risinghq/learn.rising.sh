from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler

from z_from_counts import z_from_counts


def z_expected(counts, k):
    total = sum(counts.values())
    return sum(n * (1 - 2 * int(bits[-1 - k])) for bits, n in counts.items()) / total


def test_qubit_0_is_the_rightmost_character():
    counts = {"10": 30, "00": 10}
    for k in (0, 1):
        got = z_from_counts(counts, k)
        assert abs(got - z_expected(counts, k)) < 1e-9, f"With counts = {counts} and k = {k}, `z_from_counts` returns {got!r}."


def test_matches_estimator_cos_0_8_on_qubit_0_and_1_on_qubit_1():
    qc = QuantumCircuit(3)
    qc.ry(0.8, 0)
    qc.measure_all()
    counts = StatevectorSampler(seed=5).run([qc], shots=20000).result()[0].data.meas.get_counts()
    z0, z1 = z_from_counts(counts, 0), z_from_counts(counts, 1)
    assert abs(z0 - 0.6967) < 0.03, f"With the counts of Ry(0.8) on qubit 0, `z_from_counts(counts, 0)` returns {z0:.3f}."
    assert abs(z1 - 1) < 1e-9, f"With the counts of Ry(0.8) on qubit 0, `z_from_counts(counts, 1)` returns {z1:.3f}."


def test_every_qubit():
    counts = {"011": 2, "100": 6, "110": 2, "000": 10}
    for k in (0, 1, 2):
        got = z_from_counts(counts, k)
        assert abs(got - z_expected(counts, k)) < 1e-9, f"With counts = {counts} and k = {k}, `z_from_counts` returns {got!r}."


def test_average_not_sum():
    counts = {"0": 750, "1": 250}
    got = z_from_counts(counts, 0)
    assert abs(got - z_expected(counts, 0)) < 1e-9, f"With counts = {counts} and k = 0, `z_from_counts` returns {got!r}."
