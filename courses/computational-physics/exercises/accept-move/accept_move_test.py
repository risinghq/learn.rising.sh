from accept_move import accept_move


def test_a_downhill_move_is_always_accepted():
    assert accept_move(-1, 1, 0.999), "A move that lowers the energy must be accepted."


def test_a_neutral_move_is_accepted():
    assert accept_move(0, 1, 0.99), "A move with no energy change must be accepted."


def test_an_uphill_move_follows_the_boltzmann_factor():
    assert accept_move(1, 1, 0.3), "exp(-1) is 0.368, so u = 0.3 must be accepted."
    assert not accept_move(1, 1, 0.4), "exp(-1) is 0.368, so u = 0.4 must be rejected."


def test_only_the_ratio_matters():
    assert accept_move(2, 2, 0.3), "delta_e / kT is 1, so u = 0.3 must be accepted."
    assert not accept_move(2, 2, 0.4), "delta_e / kT is 1, so u = 0.4 must be rejected."


def test_a_cold_system_refuses_uphill_moves():
    assert not accept_move(1, 0.5, 0.2), "exp(-2) is 0.135, so u = 0.2 must be rejected."
    assert accept_move(1, 0.5, 0.1), "exp(-2) is 0.135, so u = 0.1 must be accepted."
