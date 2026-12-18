from qiskit.circuit import Measure
from qiskit.circuit.library import CZGate, XGate
from qiskit.transpiler import InstructionProperties, Target

from missing_properties import missing_properties


def check(instructions, expected, case):
    target = Target(num_qubits=3)
    for gate, properties in instructions:
        target.add_instruction(gate, properties)
    got = missing_properties(target)
    assert got == expected, f"With {case}, `missing_properties` returns {got} and not {expected}."


COMPLETE = InstructionProperties(error=1e-3, duration=5e-8)


def test_complete_target():
    check([(XGate(), {(0,): COMPLETE, (1,): COMPLETE})], [], "a complete target")


def test_no_duration():
    check(
        [(XGate(), {(0,): COMPLETE, (1,): InstructionProperties(error=1e-3)})],
        [("x", (1,))],
        "an X without duration on qubit 1",
    )


def test_no_error():
    check(
        [(CZGate(), {(1, 2): InstructionProperties(duration=8e-8), (0, 1): COMPLETE})],
        [("cz", (1, 2))],
        "a CZ without error on (1, 2)",
    )


def test_no_properties_in_order():
    check(
        [(XGate(), {(2,): None, (0,): None}), (Measure(), {(1,): None})],
        [("measure", (1,)), ("x", (0,)), ("x", (2,))],
        "three instructions without properties",
    )


def test_zero_is_a_value():
    check(
        [(XGate(), {(0,): InstructionProperties(error=0.0, duration=0.0)})],
        [],
        "an X with error 0 and duration 0",
    )
