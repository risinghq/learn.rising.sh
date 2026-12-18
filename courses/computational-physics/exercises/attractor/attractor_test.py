from attractor import attractor


def test_fixed_point():
    got = attractor(2.8)
    assert got == [0.6429], f"At mu = 2.8 the orbit rests at 0.6429, got {got!r}."


def test_two_cycle():
    got = attractor(3.2)
    assert got == [0.513, 0.7995], f"At mu = 3.2 the orbit has two values, got {got!r}."


def test_four_cycle_is_sorted():
    got = attractor(3.5)
    want = [0.3828, 0.5009, 0.8269, 0.875]
    assert got == want, f"At mu = 3.5 expect {want} in increasing order, got {got!r}."


def test_three_cycle():
    got = attractor(3.83)
    assert len(got) == 3, f"At mu = 3.83 there are three values, got {got!r}."
