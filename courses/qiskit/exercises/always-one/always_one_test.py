from circuits import aer_counts, gates
from always_one import always_one


def test_final_result_is_always_1():
    got = dict(aer_counts(always_one))
    assert set(got) == {"1"}, f"The outcomes are {got}. Make only 1 appear."


def test_still_a_coin_with_h_and_x_inside_if_test():
    names = gates(always_one)
    assert names["h"] == 1 and names["if_else"] == 1, (
        "Change only the condition: the H and the `if_test` must stay."
    )
    outside = sum(1 for inst in always_one.data if inst.operation.name == "x")
    assert outside == 0 and names["x"] == 1, "The X must be applied inside the `if_test`, not outside."


def test_other_seed():
    got = dict(aer_counts(always_one, shots=2000, seed=3))
    assert set(got) == {"1"}, f"With seed = 3 and 2000 shots the outcomes are {got}."
