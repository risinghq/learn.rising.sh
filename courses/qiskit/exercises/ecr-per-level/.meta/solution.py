import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit.library import UnitaryGate
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeSherbrooke

backend = FakeSherbrooke()


def unitary_and_swap(seed):
    rng = np.random.default_rng(seed)
    q, _ = np.linalg.qr(rng.normal(size=(4, 4)) + 1j * rng.normal(size=(4, 4)))
    qc = QuantumCircuit(2)
    qc.append(UnitaryGate(q), range(2))
    qc.swap(0, 1)
    return qc


def ecr_per_level(circuit):
    counts = []
    for level in range(4):
        pm = generate_preset_pass_manager(level, backend=backend, seed_transpiler=12345)
        counts.append(pm.run(circuit).count_ops().get("ecr", 0))
    return counts


print(ecr_per_level(unitary_and_swap(12345)))
