from qiskit import QuantumCircuit
from qiskit.circuit import Measure, Parameter
from qiskit.circuit.library import CZGate, RZGate, SXGate
from qiskit.transpiler import InstructionProperties, Target, generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez

from circuit_success import success


def pair():
    target = Target(num_qubits=2)
    target.add_instruction(CZGate(), {(0, 1): InstructionProperties(error=0.01)})
    target.add_instruction(SXGate(), {(0,): InstructionProperties(error=None), (1,): None})
    target.add_instruction(RZGate(Parameter("t")), {(0,): None, (1,): None})
    target.add_instruction(Measure(), {(q,): InstructionProperties(error=0.02) for q in range(2)})
    return target


def test_multiplies_gate_and_readout_errors():
    qc = QuantumCircuit(2)
    qc.sx(0)
    qc.cz(0, 1)
    qc.measure_all()
    got = success(qc, pair())
    assert abs(got - 0.99 * 0.98**2) < 1e-12, (
        f"For one cz and two measurements, `success` returns {got}."
    )


def test_counts_a_repeated_gate_each_time():
    qc = QuantumCircuit(2)
    qc.cz(0, 1)
    qc.cz(0, 1)
    got = success(qc, pair())
    assert abs(got - 0.99**2) < 1e-12, f"For two cz on the same pair, `success` returns {got}."


def test_error_aware_layout_wins_on_fake_fez():
    fez = FakeFez()
    ghz = QuantumCircuit(5)
    ghz.h(0)
    for i in range(4):
        ghz.cx(i, i + 1)
    ghz.measure_all()
    aware = generate_preset_pass_manager(2, backend=fez, seed_transpiler=1).run(ghz)
    blind = generate_preset_pass_manager(
        2,
        coupling_map=fez.coupling_map,
        basis_gates=list(fez.target.operation_names),
        seed_transpiler=1,
    ).run(ghz)
    got = (round(success(aware, fez.target), 3), round(success(blind, fez.target), 3))
    assert got == (0.96, 0.933), f"For a 5-qubit GHZ on FakeFez, `success` returns {got}."
