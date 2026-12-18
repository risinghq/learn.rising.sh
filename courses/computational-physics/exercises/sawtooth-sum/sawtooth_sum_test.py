from sawtooth_sum import sawtooth_sum


def test_one_term_is_a_sine():
    got = sawtooth_sum(2.0, 1)
    assert got == 1.8186, f"One term is 2 sin(t) = 1.8186 at t = 2, got {got!r}."


def test_two_terms_use_a_minus_sign():
    got = sawtooth_sum(2.0, 2)
    assert got == 2.5754, f"Two terms give 2.5754 at t = 2, got {got!r}."


def test_many_terms_approach_the_ramp():
    for terms, want in [(5, 1.6768), (20, 2.0176), (100, 2.001)]:
        got = sawtooth_sum(2.0, terms)
        assert got == want, f"{terms} terms give {want} at t = 2, got {got!r}."


def test_odd_in_time():
    got = sawtooth_sum(-2.0, 20)
    assert got == -2.0176, f"The series is odd in t, so t = -2 gives -2.0176, got {got!r}."
