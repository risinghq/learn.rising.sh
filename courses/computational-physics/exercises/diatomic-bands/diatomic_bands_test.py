import numpy as np

from diatomic_bands import diatomic_bands


def test_at_the_zone_centre_the_acoustic_band_is_zero():
    acoustic, optical = diatomic_bands(0.0, 1.0, 1.0, 2.0)
    assert abs(acoustic) < 1e-7


def test_at_the_zone_centre_the_optical_band_is_set_by_both_masses():
    acoustic, optical = diatomic_bands(0.0, 1.5, 1.0, 3.0)
    assert np.isclose(optical, np.sqrt(2 * 1.5 * (1 / 1.0 + 1 / 3.0)))


def test_at_the_zone_edge_each_band_is_one_mass_alone():
    acoustic, optical = diatomic_bands(np.pi, 1.0, 1.0, 2.0)
    assert np.isclose(acoustic, np.sqrt(2 * 1.0 / 2.0))
    assert np.isclose(optical, np.sqrt(2 * 1.0 / 1.0))


def test_equal_masses_fold_the_monatomic_curve():
    k, m, q = 2.0, 1.5, 1.1
    acoustic, optical = diatomic_bands(q, k, m, m)
    one = 2 * np.sqrt(k / m) * np.abs(np.sin(q / 4))
    other = 2 * np.sqrt(k / m) * np.abs(np.cos(q / 4))
    assert np.isclose(acoustic, one) and np.isclose(optical, other)


def test_the_bands_are_ordered_and_the_masses_can_swap_places():
    a1, o1 = diatomic_bands(0.7, 1.0, 1.0, 2.0)
    a2, o2 = diatomic_bands(0.7, 1.0, 2.0, 1.0)
    assert a1 < o1
    assert np.isclose(a1, a2) and np.isclose(o1, o2)
