from alias import alias


def test_below_the_limit_is_unchanged():
    for freq in [0, 5, 12, 16]:
        got = alias(freq, 32)
        assert got == float(freq), f"{freq} Hz at 32 Hz is already below 16, got {got!r}."


def test_above_the_limit_folds_down():
    for freq, want in [(20, 12.0), (27, 5.0), (31, 1.0)]:
        got = alias(freq, 32)
        assert got == want, f"{freq} Hz sampled at 32 Hz reads {want}, got {got!r}."


def test_a_whole_multiple_of_the_rate_is_zero():
    for freq in [32, 64]:
        got = alias(freq, 32)
        assert got == 0.0, f"{freq} Hz at 32 Hz looks constant, got {got!r}."


def test_it_wraps_past_one_rate():
    for freq, want in [(40, 8.0), (50, 14.0), (60, 4.0)]:
        got = alias(freq, 32)
        assert got == want, f"{freq} Hz sampled at 32 Hz reads {want}, got {got!r}."


def test_mains_hum_on_a_100_hz_sensor():
    got = alias(60, 100)
    assert got == 40.0, f"60 Hz at 100 Hz reads 40.0, got {got!r}."
