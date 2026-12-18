import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit import Delay, Parameter
from qiskit.circuit.library import XGate, efficient_su2
from qiskit.transpiler import (
    InstructionProperties,
    PassManager,
    Target,
    generate_preset_pass_manager,
)
from qiskit.transpiler.passes.scheduling import ALAPScheduleAnalysis, PadDelay
from qiskit_ibm_runtime.fake_provider import FakeSherbrooke

from idle_fractions import idle_fractions


def padded(circuit, target):
    return PassManager([ALAPScheduleAnalysis(target=target), PadDelay(target=target)]).run(circuit)


def three_qubits():
    target = Target(num_qubits=3, dt=1e-9)
    target.add_instruction(
        XGate(), {(q,): InstructionProperties(duration=100e-9) for q in range(3)}
    )
    target.add_instruction(Delay(Parameter("t")), {(q,): None for q in range(3)})
    return target


def test_skips_qubits_that_only_wait():
    target = three_qubits()
    qc = QuantumCircuit(3)
    qc.x(0)
    qc.x(0)
    qc.x(1)
    got = idle_fractions(padded(qc, target), target)
    assert got == {0: 0.0, 1: 0.5}, (
        f"For two x on qubit 0 and one x on qubit 1, `idle_fractions` returns {got}."
    )


def test_adds_every_wait():
    target = three_qubits()
    qc = QuantumCircuit(3)
    qc.x(1)
    qc.x(0)
    qc.x(0)
    qc.barrier(0, 1)
    qc.x(0)
    qc.x(0)
    qc.x(1)
    got = idle_fractions(padded(qc, target), target)
    assert got == {0: 0.0, 1: 0.5}, (
        f"For four x on qubit 0 and two x on qubit 1, one each side of a barrier, `idle_fractions` returns {got}."
    )


def test_sherbrooke_circuit():
    target = FakeSherbrooke().target
    qc = efficient_su2(12, entanglement="circular", reps=1)
    qc_t = generate_preset_pass_manager(1, target=target, seed_transpiler=12345).run(qc)
    qc_t.assign_parameters(
        np.random.default_rng(1234).uniform(-np.pi, np.pi, qc_t.num_parameters), inplace=True
    )
    got = idle_fractions(padded(qc_t, target), target)
    summary = (sorted(got), round(min(got.values()), 3), round(max(got.values()), 3))
    expected = ([20, 21, 22, 23, 24, 33, 34, 39, 40, 41, 42, 43], 0.775, 0.819)
    assert summary == expected, (
        f"For the lesson's circuit on FakeSherbrooke, `idle_fractions` gives {summary}."
    )
