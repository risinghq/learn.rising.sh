import numpy as np
from qiskit.quantum_info import SparsePauliOp

from commutator import commutator


def chain(n):
    return SparsePauliOp.from_sparse_list(
        [(p, [i, i + 1], 1) for i in range(n - 1) for p in ("XX", "YY", "ZZ")],
        num_qubits=n,
    )


def is_zero(op):
    return len(op) == 1 and np.allclose(op.coeffs, 0)


def test_x_and_y_give_2i_z():
    result = commutator(SparsePauliOp("X"), SparsePauliOp("Y"))
    assert result.paulis.to_labels() == ["Z"] and np.allclose(result.coeffs, [2j]), (
        f"[X, Y] gave {result.paulis.to_labels()} with coefficients {result.coeffs.tolist()}, and it is 2i Z, one term."
    )


def test_z_and_x_give_2i_y():
    result = commutator(SparsePauliOp("Z"), SparsePauliOp("X"))
    assert result.paulis.to_labels() == ["Y"] and np.allclose(result.coeffs, [2j]), (
        f"[Z, X] gave {result.paulis.to_labels()} with coefficients {result.coeffs.tolist()}, and it is 2i Y, one term."
    )


def test_xx_and_zz_commute():
    result = commutator(SparsePauliOp("XX"), SparsePauliOp("ZZ"))
    assert is_zero(result), (
        f"[XX, ZZ] gave {result.paulis.to_labels()} with coefficients {result.coeffs.tolist()}. It is zero: one identity term with coefficient 0."
    )


def test_chain_conserves_total_z():
    total_z = SparsePauliOp.from_sparse_list([("Z", [i], 1) for i in range(4)], num_qubits=4)
    result = commutator(chain(4), total_z)
    assert is_zero(result), (
        f"[H, Z0 + Z1 + Z2 + Z3] gave {len(result)} terms. The chain conserves the total Z, so it is zero."
    )


def test_chain_and_one_z_match_the_matrices():
    a = chain(3)
    b = SparsePauliOp.from_sparse_list([("Z", [0], 1)], num_qubits=3)
    A, B = a.to_matrix(), b.to_matrix()
    result = commutator(a, b)
    assert np.allclose(result.to_matrix(), A @ B - B @ A), (
        "[H, Z0] does not match AB - BA computed with the matrices."
    )
