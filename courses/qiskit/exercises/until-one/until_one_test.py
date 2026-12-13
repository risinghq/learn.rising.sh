from circuits import aer_counts, gates
from until_one import until_one


def test_circuit_has_a_while_loop_and_one_classical_bit():
    qc = until_one()
    assert qc.num_clbits == 1, f"The circuit has {qc.num_clbits} classical bits and must have one."
    assert gates(qc)["while_loop"] == 1, "A `while_loop` that repeats the coin is missing."


def test_the_1_comes_from_the_loop_without_any_x_gate():
    assert gates(until_one())["x"] == 0, "The 1 must come out of the loop that repeats the coin, not from an X gate."


def test_final_result_is_always_1():
    got = dict(aer_counts(until_one(), shots=500))
    assert set(got) == {"1"}, f"The outcomes are {got}. Make only 1 appear."


def test_other_seed():
    got = dict(aer_counts(until_one(), shots=2000, seed=3))
    assert set(got) == {"1"}, f"With seed = 3 and 2000 shots the outcomes are {got}."
