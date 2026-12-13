import numpy as np

from circuits import counts, gates, state

from bell_distinct import anti

DIFFERENT_BELL = np.array([0, 1, 1, 0]) / np.sqrt(2)


def test_qubits_always_differ():
    got = sorted(counts(anti))
    assert got == ["01", "10"], f"The outcomes are {got}. Only 01 and 10 should appear."


def test_state_is_01_plus_10():
    assert state(anti).equiv(DIFFERENT_BELL), "The state before measurement is not (|01⟩ + |10⟩)/√2."


def test_adds_one_gate_to_the_bell_state():
    names = gates(anti)
    extra = sum(names.values()) - names["barrier"] - names["measure"] - 2
    assert extra == 1, f"You added {extra} gates after the H and the CNOT; add exactly one."


def test_outcomes_are_balanced():
    got = counts(anti, shots=4096, seed=99)
    assert 2048 - 256 <= got.get("01", 0) <= 2048 + 256, (
        f"With seed = 99 and 4096 shots the counts are {dict(sorted(got.items()))}."
    )
