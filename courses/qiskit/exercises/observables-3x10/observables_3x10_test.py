import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit import Parameter
from qiskit.primitives import StatevectorEstimator
from qiskit.quantum_info import SparsePauliOp

from observables_3x10 import sweep_evs

PAULIS = ["ZZZ", "XXX", "YYY"]


def reference():
    circ = QuantumCircuit(3)
    circ.ry(Parameter("a"), 0)
    circ.cx(0, 1)
    circ.cx(1, 2)
    values = np.linspace(0, np.pi, 10)[:, None]
    return np.array(
        [StatevectorEstimator().run([(circ, SparsePauliOp(p), values)]).result()[0].data.evs for p in PAULIS]
    )


def test_one_row_per_observable_and_one_column_per_value():
    shape = sweep_evs.shape
    assert shape == (3, 10), f"`sweep_evs` has shape {shape}; it needs one row per observable and one column per value of `a`."


def test_rows_follow_the_observables():
    want = reference()
    got = np.round(sweep_evs, 3)
    for row, pauli in enumerate(PAULIS):
        assert np.allclose(got[row], want[row], atol=1e-3), (
            f"Row {row} of `sweep_evs` is {got[row].tolist()}; it is not the row of the observable {pauli}."
        )
