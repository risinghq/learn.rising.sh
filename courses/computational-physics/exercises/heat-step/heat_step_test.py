from heat_step import heat_step


def test_a_spike_spreads_to_its_neighbours():
    got = heat_step([0, 0, 100, 0, 0], 0.25)
    assert got == [0, 25, 50, 25, 0], f"Expected [0, 25, 50, 25, 0], got {got}."


def test_eta_one_half_empties_the_peak():
    got = heat_step([0, 0, 100, 0, 0], 0.5)
    assert got == [0, 50, 0, 50, 0], f"Expected [0, 50, 0, 50, 0], got {got}."


def test_the_ends_are_held():
    got = heat_step([10, 0, 0, 0, 20], 0.25)
    assert got == [10, 2.5, 0.0, 5.0, 20], f"Expected [10, 2.5, 0.0, 5.0, 20], got {got}."


def test_the_input_is_not_changed():
    temps = [0, 0, 100, 0, 0]
    heat_step(temps, 0.25)
    assert temps == [0, 0, 100, 0, 0], f"The input changed to {temps}."


def test_a_straight_profile_does_not_change():
    temps = [0.0, 1.0, 2.0, 3.0, 4.0]
    assert heat_step(temps, 0.4) == temps, "A straight line has no curvature, so it stays."
