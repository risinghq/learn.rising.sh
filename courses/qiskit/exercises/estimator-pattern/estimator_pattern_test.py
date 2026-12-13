from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp, Statevector
from qiskit_ibm_runtime.fake_provider import FakeBelemV2

from estimator_pattern import pattern


def outside_chip(isa):
    backend = FakeBelemV2()
    neighbors = {tuple(edge) for edge in backend.coupling_map.get_edges()}
    outside = []
    for inst in isa.data:
        qubits = tuple(isa.find_bit(q).index for q in inst.qubits)
        if inst.operation.name not in backend.operation_names:
            outside.append(inst.operation.name)
        elif len(qubits) == 2 and qubits not in neighbors:
            outside.append(f"{inst.operation.name} {qubits[0]}-{qubits[1]}")
    return sorted(set(outside))


def ghz(pairs):
    qc = QuantumCircuit(3)
    qc.h(0)
    for control, target in pairs:
        qc.cx(control, target)
    return qc


def observable():
    return SparsePauliOp(["ZZI", "IZZ", "XXX"])


def ideal(qc, obs):
    return float(Statevector(qc).expectation_value(obs).real)


def check(qc, obs, level, context):
    isa, value = pattern(qc, obs, level)
    outside, value = outside_chip(isa), round(value, 6)
    assert not outside and abs(value - ideal(qc, obs)) < 1e-6, (
        f"{context}, `pattern` returns a circuit with {outside} outside the chip and the value {value}."
    )


def test_ghz_at_level_1():
    check(ghz([(0, 1), (1, 2)]), observable(), 1, "With level = 1")


def test_other_levels():
    for level in (0, 3):
        check(ghz([(0, 1), (1, 2)]), observable(), level, f"With level = {level}")


def test_routing():
    for level in (1, 3):
        check(
            ghz([(0, 1), (0, 2)]),
            observable(),
            level,
            f"With a CNOT between qubits 0 and 2 and level = {level}",
        )
