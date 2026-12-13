from qiskit import QuantumCircuit
from qiskit.providers.fake_provider import GenericBackendV2
from qiskit.transpiler import CouplingMap, generate_preset_pass_manager

from cx_ghz_line import transpiled_cx

CHIP = GenericBackendV2(15, coupling_map=CouplingMap.from_line(15), seed=1)


def ghz(n):
    qc = QuantumCircuit(n)
    qc.h(0)
    qc.cx(0, range(1, n))
    return qc


def reference(n, level):
    return generate_preset_pass_manager(level, backend=CHIP, seed_transpiler=1234).run(ghz(n)).count_ops().get("cx", 0)


def test_routing_adds_cx_to_the_original_14():
    got = transpiled_cx(ghz(15), 0)
    assert got > 14, f"With level = 0 you get {got} cx; the routing SWAPs should add more than the original 14."


def test_level_3_uses_fewer_cx_than_level_0():
    low, high = transpiled_cx(ghz(15), 0), transpiled_cx(ghz(15), 3)
    assert high < low, f"Level 3 leaves {high} cx and level 0 leaves {low}."


def test_other_sizes_and_levels():
    for n in (8, 10):
        for level in range(4):
            got = transpiled_cx(ghz(n), level)
            assert got == reference(n, level), f"With n = {n} and level = {level} your function returns {got} cx."
