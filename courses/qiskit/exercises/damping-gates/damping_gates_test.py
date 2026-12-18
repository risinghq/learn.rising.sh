from qiskit import QuantumCircuit
from qiskit.circuit.library import efficient_su2
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer import AerSimulator

from damping_gates import damping_cx


def chain():
    qc = QuantumCircuit(3)
    qc.cx(0, 1)
    qc.cx(1, 2)
    return qc


def su2():
    return generate_preset_pass_manager(3, AerSimulator()).run(efficient_su2(8))


def test_control_counts():
    got = damping_cx(chain(), "IIZ")
    assert got == 1, f"For cx(0, 1), cx(1, 2) and Z on qubit 0, `damping_cx` returns {got}."


def test_observable_spreads_back():
    got = damping_cx(chain(), "ZII")
    assert got == 2, f"For cx(0, 1), cx(1, 2) and Z on qubit 2, `damping_cx` returns {got}."


def test_all_z_on_efficient_su2():
    got = damping_cx(su2(), "Z" * 8)
    assert got == 10, (
        f"For the transpiled efficient_su2(8) and Z on every qubit, `damping_cx` returns {got}."
    )


def test_one_z_on_efficient_su2():
    got = damping_cx(su2(), "ZIIIIIII")
    assert got == 6, (
        f"For the transpiled efficient_su2(8) and Z on qubit 7, `damping_cx` returns {got}."
    )
