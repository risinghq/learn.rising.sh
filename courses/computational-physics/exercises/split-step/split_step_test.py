import numpy as np
import pytest

from split_step import split_step

N, L = 256, 20.0
X = np.linspace(-L / 2, L / 2, N, endpoint=False)


def test_a_plane_wave_gains_the_kinetic_phase():
    k = 2 * np.pi * 3 / L
    psi = np.exp(1j * k * X)
    got = split_step(psi, np.zeros(N), X, 0.1)
    want = np.exp(-0.5j * k**2 * 0.1) * psi
    assert np.allclose(got, want, atol=1e-10), (
        f"The phase is wrong; largest error {np.abs(got - want).max():.2e}."
    )


def test_a_constant_potential_adds_a_constant_phase():
    k = 2 * np.pi * 2 / L
    psi = np.exp(1j * k * X)
    got = split_step(psi, np.full(N, 3.0), X, 0.1)
    want = np.exp(-1j * (0.5 * k**2 + 3.0) * 0.1) * psi
    assert np.allclose(got, want, atol=1e-10), (
        f"The phase is wrong; largest error {np.abs(got - want).max():.2e}."
    )


def test_the_norm_is_kept():
    psi = np.exp(-(X**2)) * (1 + 0j)
    got = split_step(psi, 0.5 * X**2, X, 0.05)
    before = np.sum(np.abs(psi) ** 2)
    after = np.sum(np.abs(got) ** 2)
    assert after == pytest.approx(before, rel=1e-10), (
        f"The norm went from {before} to {after}."
    )


def test_the_oscillator_ground_state_only_turns_its_phase():
    V = 0.5 * X**2
    psi0 = np.exp(-(X**2) / 2) * (1 + 0j)
    psi = psi0.copy()
    for _ in range(100):
        psi = split_step(psi, V, X, 0.01)
    want = np.exp(-0.5j * 1.0) * psi0
    error = np.abs(psi - want).max()
    assert error < 1e-3, f"After t = 1 the state is off by {error:.2e}."
