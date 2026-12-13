from circuits import counts, state

from qubit_to_bit import paired


def test_only_the_string_01_appears():
    got = sorted(counts(paired))
    assert got == ["01"], f"The outcomes are now {got}. Only '01' should appear."


def test_qubit_2_is_still_one():
    probs = {str(k): round(float(v), 2) for k, v in state(paired).probabilities_dict().items() if round(float(v), 2)}
    assert probs == {"100": 1.0}, f"Before measuring, the probabilities of `paired` are {probs}; the gates must not change."


def test_other_seed():
    got = sorted(counts(paired, shots=1000, seed=3))
    assert got == ["01"], f"With seed = 3 the outcomes are {got}."
