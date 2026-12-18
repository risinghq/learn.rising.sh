from lyapunov import lyapunov


def test_cycle_is_negative():
    for mu, want in [(2.8, -0.223), (3.2, -0.916), (3.5, -0.873)]:
        got = lyapunov(mu)
        assert got == want, f"At mu = {mu} the exponent is {want}, got {got!r}."


def test_chaos_is_positive():
    for mu, want in [(3.7, 0.353), (3.9, 0.497)]:
        got = lyapunov(mu)
        assert got == want, f"At mu = {mu} the exponent is {want}, got {got!r}."


def test_window_is_negative():
    got = lyapunov(3.84)
    assert got == -0.044, f"At mu = 3.84 the exponent is -0.044, got {got!r}."


def test_full_map_is_log_two():
    got = lyapunov(4.0)
    assert got == 0.693, f"At mu = 4 the exponent is ln 2 = 0.693, got {got!r}."
