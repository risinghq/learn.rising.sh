import itertools

import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit.library import CXGate
from qiskit.quantum_info import Operator, Pauli

from twirling_variant import variant

LABELS = ["".join(p) for p in itertools.product("IXYZ", repeat=2)]


def equals_cx(circuit):
    return Operator(circuit).equiv(Operator(CXGate()))


def part_before_cx(circuit):
    before = QuantumCircuit(2)
    for inst in circuit.data:
        if inst.operation.name == "cx":
            break
        before.append(inst.operation, [circuit.find_bit(q).index for q in inst.qubits])
    return before


def test_all_16_variants_equal_a_cx():
    for label in LABELS:
        circuit = variant(label)
        assert equals_cx(circuit), f"With before = '{label}' the circuit no longer equals a CX."


def test_before_is_the_given_pauli():
    for label in LABELS:
        before = Operator(part_before_cx(variant(label))).data
        pauli = Operator(Pauli(label)).data
        overlap = round(float(abs(np.trace(pauli.conj().T @ before)) / 4), 6)
        assert overlap == 1.0, (
            f"With before = '{label}' what goes before the CX overlaps that Pauli by {overlap}."
        )
