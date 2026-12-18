from qiskit import QuantumCircuit, qasm2
from qiskit.circuit import Parameter

from exact_text import exact_text


def check_none(qc, case):
    got = exact_text(qc)
    assert got is None, f"With {case}, `exact_text` returns {got!r}."


def test_a_bell_circuit_survives():
    qc = QuantumCircuit(2, 2)
    qc.h(0)
    qc.cx(0, 1)
    qc.measure([0, 1], [0, 1])
    got = exact_text(qc)
    assert isinstance(got, str), f"With a Bell circuit, `exact_text` returns {got!r}."
    assert qasm2.loads(got) == qc, f"This text does not give back the circuit: {got!r}."


def test_unbound_parameter():
    qc = QuantumCircuit(1)
    qc.rz(Parameter("theta"), 0)
    check_none(qc, "an unbound parameter")


def test_gate_outside_the_library():
    qc = QuantumCircuit(1)
    qc.sx(0)
    check_none(qc, "an `sx` gate")


def test_global_phase():
    qc = QuantumCircuit(1, global_phase=0.5)
    qc.h(0)
    check_none(qc, "a global phase of 0.5")
