import numpy as np
from qiskit.primitives import StatevectorEstimator
from qiskit.quantum_info import SparsePauliOp

from circuits import counts, state

from bell_on_1_and_3 import bell_1_3, for_estimator


def expectation(circuit, pauli):
    obs = SparsePauliOp.from_sparse_list([(pauli, [1, 3], 1)], num_qubits=5)
    return float(StatevectorEstimator().run([(circuit, obs)]).result()[0].data.evs)


def test_bell_1_3_measures_only_qubits_1_and_3_and_gives_00_and_11():
    assert bell_1_3.num_clbits == 2, f"`bell_1_3` has {bell_1_3.num_clbits} classical bits and it must have 2."
    got = sorted(counts(bell_1_3))
    assert got == ["00", "11"], f"The outcomes are {got}, and only 00 and 11 should appear."


def test_for_estimator_has_no_measurements_and_qubits_1_and_3_form_a_bell_state():
    assert for_estimator.num_clbits == 0, "`for_estimator` must have no classical bits and no measurements."
    zz, xx = expectation(for_estimator, "ZZ"), expectation(for_estimator, "XX")
    assert np.isclose(zz, 1) and np.isclose(xx, 1), (
        f"⟨Z₁Z₃⟩ is {zz:.2f} and ⟨X₁X₃⟩ is {xx:.2f}; in a Bell state they are 1 and 1."
    )


def test_both_circuits_prepare_the_same_state():
    a, b = state(bell_1_3), state(for_estimator)
    overlap = abs(a.inner(b)) ** 2
    assert a.equiv(b), f"The overlap between the state of `bell_1_3` and the state of `for_estimator` is {round(overlap, 2)}."


def test_idle_qubits_are_untouched():
    busy = sorted({bell_1_3.find_bit(q).index for inst in bell_1_3.data if inst.operation.name != "barrier" for q in inst.qubits})
    assert busy == [1, 3], f"`bell_1_3` uses the qubits {busy}."
