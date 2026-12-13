from qiskit.circuit.random import random_circuit

from run_program import run_program


def test_one_depth_per_circuit():
    circuits = [random_circuit(3, 2, seed=seed) for seed in range(3)]
    got = run_program(circuits)
    assert len(got) == 3 and all(isinstance(d, int) and d > 0 for d in got), (
        f"With {len(circuits)} circuits, `run_program` returns {got}."
    )


def test_four_circuits():
    circuits = [random_circuit(4, 2, seed=seed) for seed in range(4)]
    got = run_program(circuits)
    assert len(got) == len(circuits) and all(d > 0 for d in got), (
        f"With {len(circuits)} circuits, `run_program` returns {got}."
    )
