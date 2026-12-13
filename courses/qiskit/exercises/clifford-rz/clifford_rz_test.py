import numpy as np

from clifford_rz import angle, rz_counts, with_rz


def rz_angles(circuit):
    return [inst.operation.params[0] for inst in circuit.data if inst.operation.name == "rz"]


def test_runs_with_stabilizer_and_keeps_its_rz():
    assert rz_counts is not None, "The `stabilizer` simulator still rejects the circuit."
    assert rz_angles(with_rz), "The circuit no longer has an `rz`: change only the angle."


def test_angle_is_clifford():
    steps = angle / (np.pi / 2)
    assert abs(steps - round(steps)) < 1e-9, f"With angle = {angle}, the rotation is not a Clifford one."


def test_circuit_uses_the_angle():
    angles = rz_angles(with_rz)
    assert angles == [angle], f"With angle = {angle}, `with_rz` rotates the angles {angles}."


def test_distribution():
    strings = sorted(rz_counts or {})
    assert strings == ["00", "11"], f"`rz_counts` has the strings {strings}."
