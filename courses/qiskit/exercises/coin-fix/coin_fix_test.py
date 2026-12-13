from circuits import aer_counts
from coin_fix import coin, prediction


def test_bet_is_the_final_result_of_the_coin():
    got = aer_counts(coin)
    real = next(iter(got)) if len(got) == 1 else "random"
    assert prediction == real, (
        "Your bet does not match the result of `coin`. Follow both branches: what happens if the coin reads 0 and what happens if it reads 1."
    )


def test_same_circuit():
    got = sorted(aer_counts(coin, shots=2000, seed=3))
    assert got == ["0"], f"With seed = 3, `coin` ends in {got}; the circuit from the lesson changed."
