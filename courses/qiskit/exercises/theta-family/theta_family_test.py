import numpy as np

from circuits import counts, state

from theta_family import base, family

ANGLES = np.linspace(0, np.pi, 21)


def p11(circuit):
    return state(circuit).probabilities_dict().get("11", 0.0)


def test_there_are_21_circuits_without_free_parameters():
    assert len(family) == 21, f"There are {len(family)} circuits and there must be 21."
    free = [c for c in family if c.num_parameters]
    assert not free, "A circuit in `family` still has the free parameter: give it a value with `assign_parameters`."


def test_probability_of_11_follows_sin_squared_of_half_theta():
    assert len(family) == 21, "The 21 circuits are missing."
    shots = 4000
    got = np.array([counts(c, shots=shots, seed=1).get("11", 0) / shots for c in family])
    worst = np.max(np.abs(got - np.sin(ANGLES / 2) ** 2))
    assert worst < 0.05, f"The probabilities of `11` drift from sin²(θ/2) by up to {worst:.2f}."


def test_base_keeps_its_parameter():
    free = base.num_parameters
    assert free == 1, f"After building `family`, `base` has {free} free parameters."


def test_exact_angles():
    assert len(family) == 21, f"`family` has {len(family)} circuits."
    exact = np.array([p11(c) for c in family])
    off = np.flatnonzero(~np.isclose(exact, np.sin(ANGLES / 2) ** 2, atol=1e-9))
    assert not off.size, f"In circuit {off[0]} of `family`, the probability of `11` is {round(exact[off[0]], 3)}."
