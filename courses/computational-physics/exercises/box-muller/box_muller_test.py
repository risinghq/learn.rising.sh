import numpy as np

from box_muller import box_muller


def test_known_point():
    got = box_muller(np.array([np.exp(-0.5)]), np.array([0.0]))
    assert np.allclose(got, [1.0, 0.0]), "u1 = exp(-1/2), u2 = 0 gives r = 1, theta = 0."


def test_quarter_turn_moves_value_to_the_sine_half():
    got = box_muller(np.array([np.exp(-2.0)]), np.array([0.25]))
    assert np.allclose(got, [0.0, 2.0], atol=1e-12), "theta = pi/2 puts r in the second half."


def test_length_is_twice_the_input():
    u = np.linspace(0.1, 0.9, 5)
    assert box_muller(u, u).shape == (10,), "Return cosines then sines: 2n values."


def test_moments_of_many_samples():
    rng = np.random.default_rng(3)
    z = box_muller(rng.random(200000) + 1e-12, rng.random(200000))
    assert abs(z.mean()) < 0.01 and abs(z.var() - 1) < 0.02, "Standard normal: mean 0, variance 1."


def test_the_two_halves_are_uncorrelated():
    rng = np.random.default_rng(4)
    z = box_muller(rng.random(100000) + 1e-12, rng.random(100000))
    a, b = z[:100000], z[100000:]
    assert abs(np.corrcoef(a, b)[0, 1]) < 0.02, "cos and sin halves are independent."


def test_inputs_are_not_changed():
    u1 = np.array([0.3, 0.6])
    u2 = np.array([0.1, 0.9])
    box_muller(u1, u2)
    assert np.array_equal(u1, [0.3, 0.6]) and np.array_equal(u2, [0.1, 0.9]), (
        "Do not write into the inputs."
    )
