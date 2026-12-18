from ftcs_stable import is_stable


def test_small_eta_is_stable():
    assert is_stable(0.0), "Eta 0 changes nothing, so it is stable."
    assert is_stable(0.25), "Eta 0.25 is stable."


def test_one_half_is_the_edge():
    assert is_stable(0.5), "Eta 0.5 is stable. The shortest wave just flips sign."


def test_just_above_one_half_is_not_stable():
    assert not is_stable(0.51), "Eta 0.51 makes the shortest wave grow."


def test_large_eta_is_not_stable():
    assert not is_stable(0.6), "Eta 0.6 is unstable."
    assert not is_stable(1.0), "Eta 1.0 is unstable."
