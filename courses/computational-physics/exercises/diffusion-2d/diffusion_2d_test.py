import numpy as np

from diffusion_2d import diffusion_2d


def spike(n=9, at=(4, 4)):
    u = np.zeros((n, n))
    u[at] = 1.0
    return u


def test_one_step_spreads_to_four_neighbours():
    got = diffusion_2d(spike(), 0.2, 1)
    want = spike() * (1 - 0.8)
    for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        want[4 + di, 4 + dj] = 0.2
    assert np.allclose(got, want), (
        "A spike gives r to each of its four neighbours and keeps 1 - 4r."
    )


def test_total_is_conserved_across_the_wrap():
    got = diffusion_2d(spike(at=(0, 8)), 0.2, 30)
    assert np.isclose(got.sum(), 1.0), "On a periodic grid nothing leaves through an edge."


def test_the_spike_crosses_the_edge():
    got = diffusion_2d(spike(at=(0, 0)), 0.2, 1)
    assert np.isclose(got[8, 0], 0.2) and np.isclose(got[0, 8], 0.2), (
        "The neighbour of cell 0 is the last cell."
    )


def test_both_axes_diffuse_equally():
    got = diffusion_2d(spike(), 0.2, 5)
    assert np.allclose(got, got.T), "A symmetric start stays symmetric in x and y."


def test_a_constant_field_does_not_change():
    u = np.full((6, 7), 3.0)
    assert np.allclose(diffusion_2d(u, 0.25, 10), u), "A flat field has no gradient."


def test_variance_grows_as_two_r_per_step_and_axis():
    n = 41
    u = np.zeros((n, n))
    u[n // 2, n // 2] = 1.0
    got = diffusion_2d(u, 0.2, 10)
    x = np.arange(n) - n // 2
    var_x = (got.sum(axis=1) * x**2).sum()
    assert np.isclose(var_x, 2 * 0.2 * 10), "Each axis gains 2 r of variance per step."


def test_the_input_is_not_changed():
    u = spike()
    before = u.copy()
    diffusion_2d(u, 0.2, 3)
    assert np.array_equal(u, before), "The caller's array stays as it was."


def test_zero_steps_returns_a_copy():
    u = spike()
    got = diffusion_2d(u, 0.2, 0)
    assert np.array_equal(got, u) and got is not u, "Zero steps returns an equal, separate array."
