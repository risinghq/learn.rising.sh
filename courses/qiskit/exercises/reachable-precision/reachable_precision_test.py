import math

from reachable_precision import reachable_precision


def invert(t_max, va):
    try:
        return reachable_precision(t_max, va)
    except ValueError:
        return "ValueError"


def test_inverts_the_time():
    eps, va = 0.01, 20
    time = 0.004 * math.exp(0.35 * va) / eps**2 + 60
    got = invert(time, va)
    assert abs(got - eps) < 1e-9, (
        f"With t_max = {time} and va = {va}, `reachable_precision` returns {got}."
    )


def test_budget_error():
    t_max, va = 60.0, 10
    got = invert(t_max, va)
    assert got == "ValueError", f"With t_max = {t_max} and va = {va}, it returns {got}."
