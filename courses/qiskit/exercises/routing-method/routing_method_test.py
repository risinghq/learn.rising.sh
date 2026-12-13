from qiskit.circuit.random import random_circuit
from qiskit.transpiler import CouplingMap, generate_preset_pass_manager

from routing_method import method

GRID = CouplingMap.from_grid(3, 3)


def cx_count(circuit, seed):
    pm = generate_preset_pass_manager(
        2, coupling_map=GRID, basis_gates=["cx", "rz", "sx", "x"],
        routing_method=method, seed_transpiler=seed)
    return pm.run(circuit).count_ops().get("cx", 0)


def test_55_cx_or_fewer():
    got = cx_count(random_circuit(9, 6, max_operands=2, seed=3), 0)
    assert got <= 55, f"With method = {method!r} {got} CNOT come out."


def test_other_seeds():
    for seed in (1, 2):
        got = cx_count(random_circuit(9, 6, max_operands=2, seed=3), seed)
        assert got <= 55, f"With seed = {seed} and method = {method!r} {got} CNOT come out."


def test_deeper_circuit():
    got = cx_count(random_circuit(9, 8, max_operands=2, seed=7), 0)
    assert got <= 60, f"With a circuit of 8 layers and method = {method!r} {got} CNOT come out."
