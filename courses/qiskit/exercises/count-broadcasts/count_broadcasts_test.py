import pytest
from count_broadcasts import count_broadcasts
from qiskit import ClassicalRegister, QuantumCircuit, QuantumRegister


def build(steps):
    c0, c1 = ClassicalRegister(3, "c0"), ClassicalRegister(2, "c1")
    circuit = QuantumCircuit(QuantumRegister(1, "q"), c0, c1)
    targets = {"c0": c0, "c1": c1, "c0[0]": c0[0], "c0[1]": c0[1], "c1[0]": c1[0]}
    for kind, name in steps:
        if kind == "measure":
            circuit.measure(0, targets[name])
        else:
            with circuit.if_test((targets[name], 1)):
                circuit.x(0)
    return circuit


@pytest.mark.parametrize(
    "steps, expected",
    [
        ([("measure", "c0[0]")], 0),
        ([("if", "c0"), ("if", "c0")], 1),
        ([("if", "c0"), ("if", "c1")], 2),
        ([("if", "c0"), ("measure", "c0[1]"), ("if", "c0")], 2),
        ([("if", "c0"), ("measure", "c1[0]"), ("if", "c0")], 1),
        ([("if", "c0[0]"), ("measure", "c0[0]"), ("if", "c0[0]")], 2),
        ([("if", "c0[0]"), ("measure", "c0[1]"), ("if", "c0[0]")], 1),
        ([("if", "c0"), ("if", "c0[0]")], 2),
        ([("if", "c0"), ("if", "c1"), ("measure", "c0[0]"), ("if", "c1"), ("if", "c0")], 3),
    ],
)
def test_broadcasts(steps, expected):
    got = count_broadcasts(build(steps))
    listed = ", ".join(f"{kind} {name}" for kind, name in steps)
    assert got == expected, f"For `{listed}`, `count_broadcasts` returns {got}."
