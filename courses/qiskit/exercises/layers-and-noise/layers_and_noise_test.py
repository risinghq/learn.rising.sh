from layers_and_noise import analyzer, backend_diff, cliff_pubs, ideal, mean_difference, prediction


def noisy_again():
    noisy = analyzer.noisy_sim(cliff_pubs, seed_simulator=1)
    return mean_difference(ideal, noisy)


def test_the_difference_grows_with_the_layers():
    d = backend_diff
    assert d[0] < d[1] < d[2], f"`backend_diff` is {[round(x, 2) for x in d]}."


def test_your_bet_matches_the_difference_at_3_layers():
    d = backend_diff
    if abs(d[2] - d[0]) <= 0.5:
        real = "similar"
    else:
        real = "greater" if d[2] > d[0] else "smaller"
    assert prediction == real, (
        f"You bet {prediction!r}, but `backend_diff` is {[round(x, 2) for x in d]}."
    )


def test_uses_the_backend_model():
    d = backend_diff
    again = noisy_again()
    assert all(abs(a - b) < 1e-9 for a, b in zip(d, again, strict=True)), (
        f"`backend_diff` is {[round(x, 2) for x in d]} and simulating again with the backend's model gives {[round(x, 2) for x in again]}."
    )
