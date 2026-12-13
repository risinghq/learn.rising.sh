import numpy as np

from probability_one import probability_one


def close(got, angles, shots):
    """Whether P(1) follows sin²(θ/2) within five standard deviations, with the shape of the angles."""
    want = np.sin(angles / 2) ** 2
    sigma = np.sqrt(np.maximum(want * (1 - want), 0.01) / shots)
    return np.shape(got) == angles.shape and bool(np.all(np.abs(np.asarray(got) - want) < 5 * sigma))


def test_five_angles_from_0_to_pi():
    angles = np.linspace(0, np.pi, 5)
    got = probability_one(angles, 4000)
    assert close(got, angles, 4000), f"With five angles from 0 to π and 4000 shots, `probability_one` returns {np.round(got, 3).tolist()}."


def test_any_shape():
    angles = [[0.0, 0.5, 1.0], [1.5, 2.0, 2.5]]
    got = probability_one(np.array(angles), 6000)
    assert close(got, np.array(angles), 6000), (
        f"With angles = {angles} and 6000 shots, `probability_one` returns {np.round(got, 3).tolist()}, of shape {np.shape(got)}."
    )


def test_a_single_angle():
    angles = np.array([np.pi / 2])
    got = probability_one(angles, 8000)
    assert close(got, angles, 8000), f"With a single angle, angles = [π/2], and 8000 shots, `probability_one` returns {np.round(got, 3).tolist()}."
