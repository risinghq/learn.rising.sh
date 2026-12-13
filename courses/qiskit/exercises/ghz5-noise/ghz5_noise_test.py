from ghz5_noise import counts, ideal, noise_fraction, prediction

OPTIONS = [0.01, 0.2, 0.6]


def test_ideal_counts_the_00000_and_11111_shots():
    expected = counts.get("00000", 0) + counts.get("11111", 0)
    assert ideal == expected, f"`ideal` is {ideal}, with {sum(counts.values())} shots in total."


def test_bet_is_the_option_closest_to_the_measured_fraction():
    best = min(OPTIONS, key=lambda o: abs(o - noise_fraction))
    assert prediction == best, f"You bet {prediction}, but `noise_fraction` is {noise_fraction:.3f}."


def test_noise_fraction_is_plausible():
    assert 0.02 < noise_fraction < 0.6, (
        f"`noise_fraction` is {round(noise_fraction, 3)}, with {sum(counts.values())} shots."
    )
