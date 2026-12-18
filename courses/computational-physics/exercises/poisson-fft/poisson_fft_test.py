import numpy as np

from poisson_fft import poisson_fft


def laplacian(phi):
    return (
        np.roll(phi, 1, 0)
        + np.roll(phi, -1, 0)
        + np.roll(phi, 1, 1)
        + np.roll(phi, -1, 1)
        - 4 * phi
    )


def test_a_single_wave():
    n = 16
    x = np.arange(n)
    rho = np.cos(2 * np.pi * 2 * x / n)[None, :] * np.ones((n, 1))
    k2 = 2 - 2 * np.cos(2 * np.pi * 2 / n)
    got = poisson_fft(rho)
    assert np.allclose(got, rho / k2), (
        "A cosine charge gives the same cosine, divided by 2 - 2 cos k."
    )


def test_the_equation_holds_on_the_grid():
    rng = np.random.default_rng(1)
    rho = rng.normal(size=(12, 12))
    rho -= rho.mean()
    got = laplacian(poisson_fft(rho))
    assert np.allclose(-got, rho), "The five-point laplacian of phi should equal minus rho."


def test_a_rectangular_grid():
    rng = np.random.default_rng(2)
    rho = rng.normal(size=(8, 20))
    rho -= rho.mean()
    got = laplacian(poisson_fft(rho))
    assert np.allclose(-got, rho), "Axis 0 has 8 points and axis 1 has 20; keep them apart."


def test_the_mean_of_phi_is_zero():
    rng = np.random.default_rng(3)
    phi = poisson_fft(rng.normal(size=(10, 10)))
    assert abs(phi.mean()) < 1e-12, f"The potential should have mean zero, got {phi.mean()}."


def test_a_net_charge_is_neutralised():
    rho = np.zeros((10, 10))
    rho[3, 4] = 5.0
    got = laplacian(poisson_fft(rho))
    assert np.allclose(-got, rho - rho.mean()), "The mean charge is removed before solving."


def test_a_dipole_has_opposite_signs():
    rho = np.zeros((32, 32))
    rho[16, 10] = 1.0
    rho[16, 22] = -1.0
    phi = poisson_fft(rho)
    assert phi[16, 10] > 0 > phi[16, 22], (
        "Potential is high at the plus charge and low at the minus charge."
    )
