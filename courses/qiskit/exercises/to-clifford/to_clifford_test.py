import numpy as np
from qiskit.circuit.library import efficient_su2
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer import AerSimulator

from to_clifford import to_clifford

STEP = np.pi / 2


def rounded(params):
    return np.rint(np.asarray(params) / STEP) * STEP


def test_rounds_to_the_nearest_multiple_of_pi_over_2():
    params = [0.1, 2.0, 4.0, 5.9]
    got = np.asarray(to_clifford(params))
    assert np.allclose(got, rounded(params)), f"With params = {params}, `to_clifford` returns {np.round(got, 3).tolist()}."


def test_efficient_su2_with_those_angles_runs_with_stabilizer():
    base = efficient_su2(6)
    params = np.random.default_rng(3).uniform(0, 2 * np.pi, base.num_parameters)
    measured = base.copy()
    measured.measure_all()
    sim = AerSimulator(method="stabilizer", seed_simulator=3)
    pm = generate_preset_pass_manager(1, sim)
    got = np.asarray(to_clifford(params))
    counts = sim.run(pm.run(measured.assign_parameters(got)), shots=64).result().get_counts()
    assert sum(counts.values()) == 64, f"`to_clifford` returns angles that `stabilizer` does not accept: {np.round(got[:4], 3).tolist()}…"


def test_negative_and_large_angles():
    params = [-0.3, -2.0, 7.0, 10.0, -4.0]
    got = np.asarray(to_clifford(params))
    assert np.allclose(got, rounded(params)), f"With params = {params}, `to_clifford` returns {np.round(got, 3).tolist()}."


def test_keeps_the_shape():
    params = np.random.default_rng(5).uniform(-6, 6, 40)
    got = np.asarray(to_clifford(params))
    wrong = int(np.sum(~np.isclose(got, rounded(params))))
    assert got.shape == params.shape and np.allclose(got, rounded(params)), (
        f"With 40 random angles, `to_clifford` returns something of shape {got.shape}, with {wrong} badly rounded angles."
    )
