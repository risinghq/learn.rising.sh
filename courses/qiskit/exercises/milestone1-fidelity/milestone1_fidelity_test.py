import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp, Statevector
from scipy.linalg import expm

from milestone1_fidelity import fidelity


def expected(J, h, dt):
    H = SparsePauliOp.from_list([("ZZ", J), ("IX", h), ("XI", h)])
    exact = expm(-1j * H.to_matrix() * dt) @ np.array([1, 0, 0, 0])
    qc = QuantumCircuit(2)
    qc.rzz(2 * J * dt, 0, 1)
    qc.rx(2 * h * dt, 0)
    qc.rx(2 * h * dt, 1)
    return abs(np.vdot(exact, Statevector.from_instruction(qc).data)) ** 2


def test_fidelity_matches_the_exact_evolution():
    got = fidelity(1.0, 0.5, 0.1)
    assert abs(got - expected(1.0, 0.5, 0.1)) < 1e-9, (
        f"With J = 1.0, h = 0.5 and dt = 0.1, `fidelity` returns {got:.8f}."
    )


def test_other_dt():
    got = fidelity(0.8, 1.1, 0.3)
    assert abs(got - expected(0.8, 1.1, 0.3)) < 1e-9, (
        f"With dt = 0.3, `fidelity` returns {got} (short format: {got:.8f})."
    )
