import numpy as np
from scipy.linalg import expm
from qiskit.quantum_info import SparsePauliOp

from milestone9_reference import ideal_curve


def reference(n, J, h, dt, steps):
    terms = [("ZZ", [i, i + 1], J) for i in range(n - 1)]
    terms += [("X", [i], h) for i in range(n)]
    hamiltonian = SparsePauliOp.from_sparse_list(terms, num_qubits=n).to_matrix()
    magnetization = SparsePauliOp.from_sparse_list(
        [("Z", [i], 1 / n) for i in range(n)], num_qubits=n
    ).to_matrix()
    evolution = expm(-1j * hamiltonian * dt)
    state = np.zeros(2**n, dtype=complex)
    state[0] = 1
    values = []
    for _ in range(steps + 1):
        values.append(float(np.real(np.vdot(state, magnetization @ state))))
        state = evolution @ state
    return np.array(values)


def curve(n, J, h, dt, steps):
    return np.asarray(ideal_curve(n, J, h, dt, steps), dtype=float)


def test_exact_curve_holds_the_initial_instant_and_every_step():
    got = curve(4, 1.0, 0.5, 0.1, 8)
    want = reference(4, 1.0, 0.5, 0.1, 8)
    assert got.shape == (9,), f"With steps = 8, `ideal_curve` returns {got.size} points."
    assert np.allclose(got, want, atol=1e-10), (
        f"The ideal curve returns {np.round(got, 4).tolist()}; "
        f"the reference is {np.round(want, 4).tolist()}."
    )
    assert not np.allclose(got[1:], 1), (
        "The ideal curve cannot be constant with a nonzero transverse field."
    )


def test_other_chain():
    got = curve(3, 0.7, 0.4, 0.2, 4)
    want = reference(3, 0.7, 0.4, 0.2, 4)
    changes = tuple("same" if np.isclose(value, got[0]) else "changes" for value in got[1:])
    assert got.shape == (5,), f"With n = 3 and steps = 4, `ideal_curve` returns {got.size} values."
    assert np.allclose(got[1:], want[1:], atol=1e-10) and changes == ("changes",) * 4, (
        f"With n = 3, J = 0.7, h = 0.4 and dt = 0.2, `ideal_curve` returns "
        f"the change pattern {changes} relative to the start."
    )
