from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager

from broken_ring import ring


def bell():
    qc = QuantumCircuit(2)
    qc.h(0)
    qc.cx(0, 1)
    return qc


def ghz4():
    qc = QuantumCircuit(4)
    qc.h(0)
    for k in range(3):
        qc.cx(k, k + 1)
    return qc


def used_pairs(isa):
    return sorted({tuple(sorted(isa.find_bit(q).index for q in inst.qubits)) for inst in isa.data if inst.operation.num_qubits == 2})


def run(circuit, seed, level=3):
    return generate_preset_pass_manager(level, target=ring, seed_transpiler=seed).run(circuit)


def test_the_transpiler_never_uses_pair_1_2():
    pairs = used_pairs(run(bell(), 1))
    assert pairs and (1, 2) not in pairs, f"At level 3 it uses the pairs {pairs}."


def test_other_seeds_and_levels():
    for seed, level in ((2, 3), (3, 1), (4, 2)):
        pairs = used_pairs(run(ghz4(), seed, level))
        assert (1, 2) not in pairs, f"With seed = {seed} and level = {level} it uses the pairs {pairs}."


def test_rest_of_the_ring_stays():
    pairs = sorted(ring["cz"])
    assert {(0, 1), (2, 3), (3, 0)} <= set(pairs), f"The `ring` only allows cz on the pairs {pairs}."
