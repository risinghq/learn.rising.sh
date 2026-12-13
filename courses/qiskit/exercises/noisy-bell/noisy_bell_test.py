from noisy_bell import bell_counts, bet, wrong

OPTIONS = [10, 160, 1500]


def test_wrong_counts_the_01_and_10_shots():
    expected = bell_counts.get("01", 0) + bell_counts.get("10", 0)
    assert wrong == expected, f"`wrong` is {wrong}, out of {sum(bell_counts.values())} shots in total."


def test_bet_is_the_option_closest_to_the_measurement():
    best = min(OPTIONS, key=lambda option: abs(option - wrong))
    assert bet == best, f"You bet {bet}, but `wrong` is {wrong}."


def test_noise_is_the_lesson_noise():
    total = sum(bell_counts.values())
    fraction = (bell_counts.get("01", 0) + bell_counts.get("10", 0)) / total
    assert total == 4000 and 0.02 < fraction < 0.08, (
        f"`bell_counts` has {total} shots and {fraction:.1%} of them are 01 or 10."
    )
