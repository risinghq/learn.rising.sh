from ideal_vs_noisy import bet, ideal, noisy


def test_bet_is_the_noisy_fraction():
    assert isinstance(bet, (int, float)) and abs(bet - noisy) <= 0.04, (
        "Your bet is far from the fraction of correct shots with noise. "
        "Count the 5 CX gates of the 6-qubit GHZ and think how much each one loses."
    )


def test_same_noise():
    got_ideal, got_noisy = round(ideal, 3), round(noisy, 3)
    assert got_ideal == 1.0 and 0.85 < got_noisy < 1.0, (
        f"`ideal` is {got_ideal} and `noisy` is {got_noisy}; the circuit or the lesson's noise changed."
    )
