from math import pi

from qiskit import QuantumCircuit
from qiskit.quantum_info import Operator, Statevector

from circuits import gates, operator, state

from bell_by_modules import bell, probabilities, to_basis

BASIS = {"rz", "sx", "cz"}


def rounded(probs):
    return {str(k): round(float(v), 6) for k, v in probs.items()}


def ghz(n):
    qc = QuantumCircuit(n)
    qc.h(0)
    for k in range(n - 1):
        qc.cx(k, k + 1)
    return qc


def star():
    qc = QuantumCircuit(3)
    qc.h(0)
    qc.cx(0, 1)
    qc.cx(0, 2)
    return qc


def far_apart(circuit):
    return [
        inst.operation.name
        for inst in circuit.data
        if len(inst.qubits) == 2
        and abs(circuit.find_bit(inst.qubits[0]).index - circuit.find_bit(inst.qubits[1]).index) != 1
    ]


def test_bell_gives_probability_one_half_to_00_and_11():
    got = rounded(state(bell()).probabilities_dict())
    assert got == {"00": 0.5, "11": 0.5}, f"`bell()` gives the probabilities {got}."


def test_probabilities_of_a_3_qubit_ghz():
    got = rounded(probabilities(ghz(3)))
    assert got == {"000": 0.5, "111": 0.5}, f"With a 3-qubit GHZ, `probabilities` returns {got}."


def test_to_basis_leaves_only_rz_sx_and_cz():
    qc = ghz(2)
    qc.measure_all()
    used = sorted(set(gates(to_basis(qc))) - {"measure", "barrier"})
    assert set(used) <= BASIS, f"With a 2-qubit Bell circuit, `to_basis` leaves the gates {used}."


def test_bell_phase():
    expected = Statevector([1, 0, 0, 1]) / 2**0.5
    phase = "with the Bell phase" if state(bell()).equiv(expected) else "with another phase"
    assert phase == "with the Bell phase", f"`bell()` prepares the state {phase}."


def test_unbalanced_state():
    qc = QuantumCircuit(1)
    qc.ry(2 * pi / 3, 0)
    got = rounded(probabilities(qc))
    assert got == {"0": 0.25, "1": 0.75}, (
        f"With one qubit after ry(2π/3), `probabilities` returns {got}."
    )


def test_connectivity():
    out = to_basis(star())
    used = sorted(set(gates(out)) - {"measure", "barrier"})
    apart = far_apart(out)
    assert set(used) <= BASIS and not apart, (
        f"With a 3-qubit star, `to_basis` leaves the gates {used} and {apart} between qubits that are not neighbours."
    )


def test_same_operation():
    qc = star()
    out = to_basis(qc)
    result = "the same operation" if operator(out).equiv(Operator(qc)) else "another operation"
    assert result == "the same operation", f"With a 3-qubit star, `to_basis` leaves {result}."
