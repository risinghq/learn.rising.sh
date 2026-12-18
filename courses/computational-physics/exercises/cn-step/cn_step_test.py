import numpy as np
import pytest

from cn_step import cn_step


def hamiltonian(V, h):
    n = len(V)
    return (
        np.diag(1 / h**2 + np.asarray(V, dtype=float))
        + np.diag(np.full(n - 1, -0.5 / h**2), 1)
        + np.diag(np.full(n - 1, -0.5 / h**2), -1)
    )


def test_single_point_gets_a_phase():
    got = cn_step(np.array([1.0 + 0j]), [0.0], 1.0, 1.0)
    want = (1 - 0.5j) / (1 + 0.5j)
    assert got[0] == pytest.approx(want), f"Expected {want}, got {got[0]}."


def test_eigenstate_keeps_its_shape():
    V = [0.0, 1.0, 2.0, 1.0, 0.0]
    H = hamiltonian(V, 0.5)
    values, vectors = np.linalg.eigh(H)
    psi = vectors[:, 1].astype(complex)
    dt = 0.1
    got = cn_step(psi, V, 0.5, dt)
    factor = (1 - 0.5j * dt * values[1]) / (1 + 0.5j * dt * values[1])
    assert np.allclose(got, factor * psi), f"Expected {factor * psi}, got {got}."


def test_norm_is_conserved_for_a_large_step():
    x = np.arange(-5.0, 5.0, 0.1)
    psi = np.exp(-(x**2) + 2j * x)
    got = cn_step(psi, 0.5 * x**2, 0.1, 0.5)
    before = (abs(psi) ** 2).sum()
    after = (abs(got) ** 2).sum()
    assert after == pytest.approx(before), f"Expected norm {before}, got {after}."


def test_matches_a_direct_solve():
    V = np.array([0.0, 0.3, 0.6, 0.9])
    psi = np.array([1.0, 0.5j, -0.2, 0.1 + 0.1j])
    H = hamiltonian(V, 0.7)
    dt = 0.2
    left = np.eye(4) + 0.5j * dt * H
    right = np.eye(4) - 0.5j * dt * H
    want = np.linalg.solve(left, right @ psi)
    got = cn_step(psi, V, 0.7, dt)
    assert np.allclose(got, want), f"Expected {want}, got {got}."
