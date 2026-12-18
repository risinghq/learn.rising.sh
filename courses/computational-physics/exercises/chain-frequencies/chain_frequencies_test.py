import numpy as np

from chain_frequencies import chain_frequencies


def test_one_mass_between_two_walls_has_the_frequency_sqrt_2k_over_m():
    assert np.allclose(chain_frequencies(1, 3.0, 2.0), [np.sqrt(2 * 3.0 / 2.0)])


def test_two_masses_have_the_in_phase_and_the_out_of_phase_mode():
    assert np.allclose(chain_frequencies(2, 1.0, 1.0), [1.0, np.sqrt(3.0)])


def test_the_frequencies_follow_the_sine_formula():
    n, k, m = 7, 2.5, 0.8
    j = np.arange(1, n + 1)
    expected = 2 * np.sqrt(k / m) * np.sin(j * np.pi / (2 * (n + 1)))
    assert np.allclose(chain_frequencies(n, k, m), expected)


def test_frequencies_scale_with_the_square_root_of_stiffness_over_mass():
    base = chain_frequencies(4, 1.0, 1.0)
    assert np.allclose(chain_frequencies(4, 9.0, 1.0), 3 * base)
    assert np.allclose(chain_frequencies(4, 1.0, 4.0), base / 2)


def test_the_result_is_sorted_with_n_values():
    f = chain_frequencies(6, 1.0, 1.0)
    assert len(f) == 6 and np.all(np.diff(f) > 0)
