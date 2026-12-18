from pluck import pluck


def test_zero_steps_is_the_triangle():
    got = pluck(0, 1.0)
    assert len(got) == 21 and got[0] == 0 and got[10] == 1.0, f"Expected a triangle, got {got}."


def test_at_courant_one_the_string_returns_after_40_steps():
    start = pluck(0, 1.0)
    got = pluck(40, 1.0)
    assert all(abs(a - b) < 1e-9 for a, b in zip(got, start)), f"Expected the start back, got {got}."


def test_at_courant_one_it_is_upside_down_after_20_steps():
    got = pluck(20, 1.0)
    want = [-0.8, -0.9, -1.0, -0.9, -0.8]
    assert all(abs(a - b) < 1e-9 for a, b in zip(got[8:13], want)), f"Expected {want} in the middle, got {got[8:13]}."


def test_the_first_step_is_a_half_step():
    got = pluck(5, 0.5)[8:13]
    want = [0.76601562, 0.753125, 0.74316406, 0.753125, 0.76601562]
    assert all(abs(a - b) < 1e-6 for a, b in zip(got, want)), f"Expected about {want}, got {got}."


def test_a_small_courant_number_stays_bounded():
    got = max(abs(x) for x in pluck(60, 0.5))
    assert got < 1.0, f"Courant 0.5 must stay bounded, got {got}."


def test_a_courant_number_above_one_blows_up():
    got = max(abs(x) for x in pluck(60, 1.1))
    assert got > 1e6, f"Courant 1.1 must blow up, got {got}."
