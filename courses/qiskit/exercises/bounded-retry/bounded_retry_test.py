from math import pi, sin

import pytest
from bounded_retry import bounded_retry
from qiskit_aer.primitives import SamplerV2

SHOTS = 8192


def fraction_of_ones(angle, tries):
    job = SamplerV2(seed=7).run([bounded_retry(angle, tries)], shots=SHOTS)
    return job.result()[0].data.c.get_counts().get("1", 0) / SHOTS


@pytest.mark.parametrize("angle, tries", [(pi / 3, 1), (pi / 3, 3), (pi / 2, 2), (pi / 4, 6)])
def test_success_within_the_tries(angle, tries):
    expected = 1 - (1 - sin(angle / 2) ** 2) ** tries
    got = fraction_of_ones(angle, tries)
    assert abs(got - expected) < 0.03, (
        f"For angle {angle:.3f} and {tries} tries, `bounded_retry` ends in 1 in {got:.3f} "
        f"of the shots, not in about {expected:.3f}."
    )


def test_it_ends_when_one_never_comes():
    got = fraction_of_ones(0.0, 4)
    assert got == 0, f"For angle 0, `bounded_retry` ends in 1 in {got:.3f} of the shots."
