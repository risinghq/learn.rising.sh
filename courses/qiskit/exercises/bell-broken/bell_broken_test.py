import numpy as np

from circuits import counts, state

from bell_broken import bell

BELL = np.array([1, 0, 0, 1]) / np.sqrt(2)


def test_qubits_always_agree():
    got = sorted(counts(bell))
    assert got == ["00", "11"], f"The outcomes are {got}. Only 00 and 11 should appear."


def test_state_is_00_plus_11():
    assert state(bell).equiv(BELL), "The state before measurement is not (|00⟩ + |11⟩)/√2."


def test_outcomes_are_balanced():
    got = counts(bell, shots=4096, seed=99)
    low, high = 2048 - 256, 2048 + 256
    assert low <= got.get("00", 0) <= high and low <= got.get("11", 0) <= high, (
        f"With seed = 99 and 4096 shots the counts are {dict(sorted(got.items()))}."
    )
