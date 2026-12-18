from math import isclose

from entanglement_witness import is_entangled, witness

CASES = [
    ({"XX": 0.9, "ZZ": -0.6}, {"XX": 0.03, "ZZ": 0.04}, 1.5, 10.0),
    ({"XX": 0.97, "ZZ": 0.96}, {"XX": 0.008, "ZZ": 0.006}, 1.93, 93.0),
    ({"XX": 0.0, "ZZ": 1.0}, {"XX": 0.01, "ZZ": 0.0}, 1.0, 0.0),
    ({"XX": -0.5, "ZZ": -0.2}, {"XX": 0.06, "ZZ": 0.08}, 0.7, -3.0),
]


def test_sum_and_distance():
    for evs, stds, total, distance in CASES:
        got = witness(evs, stds)
        assert isclose(got[0], total, abs_tol=1e-9), (
            f"For evs={evs}, the sum from `witness` is {got[0]}."
        )
        assert isclose(got[1], distance, abs_tol=1e-6), (
            f"For evs={evs} and stds={stds}, the distance from `witness` is {got[1]}."
        )


def test_clear_cases():
    for evs, stds, _, distance in CASES:
        got = is_entangled(evs, stds)
        assert got == (distance >= 3), (
            f"For evs={evs} and stds={stds}, `is_entangled` returns {got}."
        )


def test_a_sum_above_one_is_not_enough():
    evs, stds = {"XX": 0.6, "ZZ": 0.5}, {"XX": 0.03, "ZZ": 0.04}
    got = is_entangled(evs, stds)
    assert got is not None and not got, (
        f"The sum 1.1 is 2 standard errors above 1. `is_entangled` returns {got}."
    )
    got = is_entangled(evs, stds, sigmas=1)
    assert got, f"With sigmas=1, 2 standard errors are enough. `is_entangled` returns {got}."
