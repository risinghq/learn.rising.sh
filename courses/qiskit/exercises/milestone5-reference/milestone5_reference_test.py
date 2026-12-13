import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp, Statevector

from milestone5_reference import magnetization_reference


def reference(n, J, h, dt, steps):
    observable = SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n)
    values = []
    for k in range(steps + 1):
        qc = QuantumCircuit(n)
        for _ in range(k):
            for i in range(n - 1):
                qc.rzz(2 * J * dt, i, i + 1)
            for i in range(n):
                qc.rx(2 * h * dt, i)
        values.append(float(np.real(Statevector.from_instruction(qc).expectation_value(observable))))
    return np.array(values)


def test_reference_includes_the_initial_state_and_the_later_values():
    got = np.asarray(magnetization_reference(4, 1.0, 0.5, 0.1, 4), dtype=float)
    want = reference(4, 1.0, 0.5, 0.1, 4)
    assert got.shape == (5,), f"With steps = 4, `magnetization_reference` returns {got.size} values."
    assert np.allclose(got, want, atol=1e-10), (
        f"The reference returns {np.round(got, 4).tolist()}; "
        f"the expected curve is {np.round(want, 4).tolist()}."
    )
    assert not np.allclose(got[1:], 1), "With a nonzero h, the reference cannot stay constant at one."


def test_other_chain():
    got = magnetization_reference(3, 0.7, 1.3, 0.15, 3)
    assert np.allclose(np.asarray(got, dtype=float), reference(3, 0.7, 1.3, 0.15, 3), atol=1e-10), (
        f"With n = 3, J = 0.7, h = 1.3, dt = 0.15 and steps = 3, "
        f"`magnetization_reference` returns {got}."
    )
