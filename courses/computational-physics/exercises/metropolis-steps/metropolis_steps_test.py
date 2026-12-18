from metropolis_steps import metropolis_steps


def test_an_uphill_flip_is_rejected_when_cold():
    got = metropolis_steps([1, 1, 1, 1], 0.01, [(0, 0.5)])
    assert got == [1, 1, 1, 1], f"Expected [1, 1, 1, 1], got {got}."


def test_a_downhill_flip_is_always_accepted():
    got = metropolis_steps([1, -1, 1, 1], 0.01, [(1, 0.99)])
    assert got == [1, 1, 1, 1], f"Expected [1, 1, 1, 1], got {got}."


def test_a_hot_system_accepts_an_uphill_flip():
    got = metropolis_steps([1, 1, 1, 1], 100, [(0, 0.5)])
    assert got == [-1, 1, 1, 1], f"Expected [-1, 1, 1, 1], got {got}."


def test_each_trial_sees_the_one_before():
    got = metropolis_steps([1, 1, 1, -1, -1, -1], 0.01, [(2, 0.5), (1, 0.5)])
    assert got == [1, -1, -1, -1, -1, -1], f"Expected [1, -1, -1, -1, -1, -1], got {got}."


def test_the_input_is_not_changed():
    spins = [1, -1, 1, 1]
    metropolis_steps(spins, 0.01, [(1, 0.99)])
    assert spins == [1, -1, 1, 1], f"The input changed to {spins}."
