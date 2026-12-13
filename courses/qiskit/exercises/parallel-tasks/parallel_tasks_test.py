from qiskit.circuit.random import random_circuit

from parallel_tasks import depths


def test_gathers_four_references():
    circuits = [random_circuit(3, 2, seed=seed) for seed in range(4)]
    got = depths(circuits)
    assert len(got) == 4 and all(isinstance(d, int) and d > 0 for d in got), (
        f"With 4 circuits, `depths` returns {got}."
    )


def test_two_tasks():
    circuits = [random_circuit(4, 2, seed=seed) for seed in range(2)]
    got = depths(circuits)
    assert len(got) == 2 and all(d > 0 for d in got), f"With 2 circuits, `depths` returns {got}."
