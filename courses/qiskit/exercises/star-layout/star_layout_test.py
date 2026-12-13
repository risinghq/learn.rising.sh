from qiskit import QuantumCircuit
from qiskit.transpiler import CouplingMap, generate_preset_pass_manager

from star_layout import initial_layout

CHIP = CouplingMap([[0, 1], [1, 2], [1, 3], [3, 4]])
CHIP.make_symmetric()


def star():
    qc = QuantumCircuit(4)
    qc.cx(0, 1)
    qc.cx(0, 2)
    qc.cx(0, 3)
    return qc


def swaps(layout, level=0, seed=1):
    pm = generate_preset_pass_manager(level, coupling_map=CHIP, initial_layout=layout, seed_transpiler=seed)
    return pm.run(star()).count_ops().get("swap", 0)


def test_routing_inserts_no_swap():
    layout = list(initial_layout)
    n = swaps(layout)
    assert n == 0, f"With the layout {layout} the routing inserts {n} swap. Which physical qubit has three neighbors?"


def test_other_seeds():
    layout = list(initial_layout)
    for seed in (2, 3, 4):
        n = swaps(layout, seed=seed)
        assert n == 0, f"With seed = {seed} and the layout {layout} the routing inserts {n} swap."


def test_higher_levels_keep_the_layout():
    layout = list(initial_layout)
    for level in (1, 2, 3):
        n = swaps(layout, level=level)
        assert n == 0, f"With level = {level} and the layout {layout} the routing inserts {n} swap."
