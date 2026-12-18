import numpy as np

from burgers_flux import burgers_flux


def step_profile(n=20, edge=8):
    u = np.zeros(n)
    u[:edge] = 1.0
    return u


def test_one_step_of_a_jump():
    got = burgers_flux(step_profile(), 0.5, 1)
    assert np.isclose(got[8], 0.25), "The first cell after the jump gains r * 1/2 = 0.25."


def test_cells_far_from_the_jump_stay_put():
    got = burgers_flux(step_profile(), 0.5, 3)
    assert np.allclose(got[12:16], 0.0) and np.isclose(got[4], 1.0), (
        "Away from the jump nothing changes."
    )


def test_the_sum_is_conserved():
    rng = np.random.default_rng(1)
    u = rng.uniform(0.0, 1.0, 30)
    got = burgers_flux(u, 0.4, 25)
    assert np.isclose(got.sum(), u.sum()), "Flux form conserves the sum of u on a periodic grid."


def test_the_shock_moves_at_half_speed():
    n = 400
    u = np.zeros(n)
    u[:100] = 1.0
    got = burgers_flux(u, 1.0, 200)
    shock = 120 + np.argmax(got[120:] < 0.5)
    assert 195 <= shock <= 205, (
        "A jump from 1 to 0 moves half a cell per step at r = 1: 100 + 100 cells."
    )


def test_the_ends_wrap_around():
    u = np.zeros(10)
    u[9] = 1.0
    got = burgers_flux(u, 0.5, 1)
    assert np.isclose(got[0], 0.25) and np.isclose(got[9], 0.75), "Cell 9 feeds cell 0."


def test_the_input_is_left_alone():
    u = step_profile()
    before = u.copy()
    burgers_flux(u, 0.5, 4)
    assert np.array_equal(u, before), "burgers_flux must return a new array."


def test_zero_steps_returns_a_copy():
    u = step_profile()
    got = burgers_flux(u, 0.5, 0)
    assert np.array_equal(got, u) and got is not u, "With no steps the result equals the input."
