from itertools import product

import pytest
from qiskit.quantum_info import PauliLindbladMap, QubitSparsePauli
from rates_from_fidelities import rates


def measured(true, paulis):
    model = PauliLindbladMap.from_list(list(true.items()))
    return {p: float(model.pauli_fidelity(QubitSparsePauli.from_label(p))) for p in paulis}


def check(true, paulis):
    got = rates(measured(true, paulis), list(true))
    assert got == pytest.approx(true, abs=1e-9), (
        f"For the true rates {true}, measured with {len(paulis)} Paulis, `rates` returns {got}."
    )


def test_one_term():
    check({"XI": 0.03}, ["ZI"])


def test_three_terms_share_the_fidelities():
    check({"XI": 0.03, "IX": 0.01, "XX": 0.02}, ["ZZ", "ZI", "IZ"])


def test_more_paulis_than_terms():
    check({"XI": 0.03, "ZZ": 0.01}, ["ZZ", "ZI", "IZ", "XX", "XI"])


def test_the_full_two_qubit_model():
    paulis = ["".join(p) for p in product("IXYZ", repeat=2)][1:]
    check({p: 0.001 * (i + 1) for i, p in enumerate(paulis)}, paulis)
