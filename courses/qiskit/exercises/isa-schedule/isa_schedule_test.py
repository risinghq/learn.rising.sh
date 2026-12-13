from qiskit import QuantumCircuit
from qiskit.providers.fake_provider import GenericBackendV2
from qiskit.transpiler import generate_preset_pass_manager

from isa_schedule import schedule


def rows(n):
    basis = ["rz", "sx", "x"] if n == 1 else ["cz", "rz", "sx", "x"]
    backend = GenericBackendV2(n, basis_gates=basis, seed=1)
    qc = QuantumCircuit(n)
    qc.h(0)
    if n > 1:
        qc.cx(0, 1)
    isa = generate_preset_pass_manager(1, backend=backend, scheduling_method="alap").run(qc)
    got = schedule(isa, backend)
    return len(got), len(isa.data), max((start + duration for _, _, start, duration in got), default=0)


def test_schedules_every_instruction_of_the_bell_circuit():
    got = rows(2)
    assert got[0] == got[1] and got[2] > 0, (
        f"With n = 2, `schedule` returns (rows, instructions, last end) = {got}."
    )


def test_one_qubit():
    got = rows(1)
    assert got[0] == got[1] and got[2] > 0, (
        f"With n = 1, `schedule` returns (rows, instructions, last end) = {got}."
    )
