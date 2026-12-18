from math import pi

import pytest
from fold_rzz import fold_rzz
from qiskit import QuantumCircuit
from qiskit.quantum_info import Operator


@pytest.mark.parametrize("theta", [0.4, pi / 2, -0.3, 2.0, 3 * pi / 4, pi, 5.0, -2.0, 7.0, -9.0])
def test_the_folded_circuit_is_legal_and_equivalent(theta):
    circuit = fold_rzz(theta)
    angles = [float(step.operation.params[0]) for step in circuit.get_instructions("rzz")]
    others = [step.name for step in circuit if len(step.qubits) > 1 and step.name != "rzz"]
    assert len(angles) <= 1 and not others, (
        f"For theta = {theta:.2f}, `fold_rzz` uses {len(angles)} rzz and {others}."
    )
    assert all(-1e-9 <= angle <= pi / 2 + 1e-9 for angle in angles), (
        f"For theta = {theta:.2f}, `fold_rzz` leaves the angle {angles}."
    )
    expected = QuantumCircuit(2)
    expected.rzz(theta, 0, 1)
    assert Operator(circuit).equiv(Operator(expected)), (
        f"For theta = {theta:.2f}, `fold_rzz` returns a circuit that does something else."
    )
