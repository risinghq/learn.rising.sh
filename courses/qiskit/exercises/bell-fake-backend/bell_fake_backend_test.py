from bell_fake_backend import bet, fake_counts


def test_bet_is_the_default_shot_count():
    real = sum(fake_counts.values())
    assert bet == real, (
        "Your bet does not match the Sampler's shots. It is a power of two that comes from the `default_shots` option."
    )


def test_noise_of_the_snapshot():
    total = sum(fake_counts.values())
    wrong = fake_counts.get("01", 0) + fake_counts.get("10", 0)
    assert 0 < wrong < 0.1 * total, (
        f"`fake_counts` has {wrong} of {total} shots in `01` or `10`; the fake backend's noise changed."
    )
