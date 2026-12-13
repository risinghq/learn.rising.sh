import math

from qpu_time import qpu_time


def test_inverse_square_of_precision():
    eps = 0.01
    va = 20
    got = qpu_time(eps, va)
    half = qpu_time(eps / 2, va)
    assert abs((half - 60) / (got - 60) - 4) < 1e-9, (
        f"With eps = {eps} and va = {va}, `qpu_time` returns {got}."
    )


def test_volume_enters_exponentially():
    eps, va = 0.02, 10
    base = qpu_time(eps, va) - 60
    bigger = qpu_time(eps, va + 1) - 60
    assert abs(bigger / base - math.exp(0.35)) < 1e-9, (
        f"With eps = {eps} and va = {va}, `qpu_time` returns {base + 60}."
    )
