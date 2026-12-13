import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit.library import UnitaryGate
from qiskit.quantum_info import Operator, average_gate_fidelity
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeSherbrooke

from circuits import operator

from approximate_unitary import degree

BACKEND = FakeSherbrooke()


def circuit():
    rng = np.random.default_rng(8)
    q, _ = np.linalg.qr(rng.normal(size=(4, 4)) + 1j * rng.normal(size=(4, 4)))
    qc = QuantumCircuit(2)
    qc.append(UnitaryGate(q), range(2))
    qc.swap(0, 1)
    return qc


def transpiled(approximation_degree, seed=12345):
    return generate_preset_pass_manager(3, backend=BACKEND, approximation_degree=approximation_degree, seed_transpiler=seed).run(circuit())


def test_level_3_uses_2_ecr_or_fewer():
    n = transpiled(degree).count_ops().get("ecr", 0)
    assert n <= 2, f"With degree = {degree} you get {n} ecr."


def test_other_seeds():
    for seed in (1, 2, 3):
        n = transpiled(degree, seed).count_ops().get("ecr", 0)
        assert n <= 2, f"With seed = {seed} and degree = {degree} you get {n} ecr."


def test_not_exact_but_not_too_loose():
    assert 0.9 <= degree < 1, f"`degree` is {degree}, outside the allowed interval."


def test_the_circuit_is_still_close():
    fidelity = average_gate_fidelity(operator(transpiled(degree)), Operator(circuit()))
    assert fidelity > 0.9, f"With degree = {degree}, the average gate fidelity is {fidelity:.3f}: you approximated too much."
