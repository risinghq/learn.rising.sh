import numpy as np
from qiskit.quantum_info import SparsePauliOp

from heisenberg_chain import heisenberg


def reference(n):
    return sum(
        (
            SparsePauliOp.from_sparse_list([(p, [i, i + 1], 1)], num_qubits=n)
            for i in range(n - 1)
            for p in ("XX", "YY", "ZZ")
        ),
        start=SparsePauliOp("I" * n, 0),
    )


def test_two_qubits_have_eigenvalues_minus_3_1_1_1():
    op = heisenberg(2)
    assert op.num_qubits == 2, f"With n = 2 the operator has {op.num_qubits} qubits."
    eigenvalues = np.sort(np.linalg.eigvalsh(op.to_matrix()))
    assert np.allclose(eigenvalues, [-3, 1, 1, 1]), (
        f"With n = 2 the eigenvalues are {np.round(eigenvalues, 2).tolist()}."
    )


def test_fifty_qubits_have_3_times_49_terms():
    op = heisenberg(50)
    assert op.num_qubits == 50 and len(op) == 3 * 49, (
        f"With n = 50 the operator has {len(op)} terms and should have 147."
    )


def test_other_sizes():
    for n in (3, 4, 6):
        op = heisenberg(n)
        assert op.num_qubits == n and op.equiv(reference(n)), (
            f"With n = {n} the operator has the terms {op.paulis.to_labels()}, and it is not the Heisenberg chain."
        )
