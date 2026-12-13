import functools

from qiskit import QuantumCircuit
from qiskit.circuit.random import random_circuit
from qiskit.transpiler import CouplingMap, generate_preset_pass_manager

from best_of_seeds import best_of

GRID = CouplingMap.from_grid(3, 3)


def transpile_with(qc, seed):
    return generate_preset_pass_manager(1, coupling_map=GRID, basis_gates=["cx", "rz", "sx", "x"], seed_transpiler=seed).run(qc)


def chosen(qc, seeds, kind="list"):
    given = {"list": list, "range": lambda s: range(*s), "generator": lambda s: (k for k in s)}[kind](seeds)
    out = best_of(qc, given)
    return (out, None) if isinstance(out, QuantumCircuit) else (None, type(out).__name__)


def chosen_cx(qc, seeds, kind="list"):
    circuit, _ = chosen(qc, seeds, kind)
    return None if circuit is None else cx(circuit)


def cx(circuit):
    return circuit.count_ops().get("cx", 0)


def random_9(seed):
    return random_circuit(9, 6, max_operands=2, seed=seed)


@functools.cache
def cx_with_seed(circuit_seed, seed):
    return cx(transpile_with(random_9(circuit_seed), seed))


def best_cx(circuit_seed, seeds):
    return min(cx_with_seed(circuit_seed, seed) for seed in seeds)


def test_returns_a_transpiled_circuit():
    circuit, other = chosen(random_9(7), [0, 1], "range")
    assert circuit is not None, f"`best_of` returns {other}; it must return a `QuantumCircuit`."


def test_chosen_circuit_has_the_fewest_cx_of_ten_seeds():
    got = chosen_cx(random_9(7), [0, 10], "range")
    assert got == best_cx(7, range(10)), f"With seeds = range(10), the chosen circuit has {got} cx."


def test_other_circuit():
    got = chosen_cx(random_9(3), [0, 5], "range")
    assert got == best_cx(3, range(5)), f"With another circuit, the one `best_of` chose has {got} cx."


def test_only_the_given_seeds():
    seeds = [3, 0, 1]
    got = chosen_cx(random_9(7), seeds)
    assert got == best_cx(7, seeds), f"With seeds = {seeds}, the chosen circuit has {got} cx."


def test_accepts_a_generator():
    got = chosen_cx(random_9(7), list(range(6)), "generator")
    assert got == best_cx(7, range(6)), f"With seeds = a generator from 0 to 5, the chosen one has {got} cx."
