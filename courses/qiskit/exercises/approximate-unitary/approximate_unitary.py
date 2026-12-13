import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit.library import UnitaryGate
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeSherbrooke

backend = FakeSherbrooke()

rng = np.random.default_rng(8)
q, _ = np.linalg.qr(rng.normal(size=(4, 4)) + 1j * rng.normal(size=(4, 4)))
qc = QuantumCircuit(2)
qc.append(UnitaryGate(q), range(2))
qc.swap(0, 1)

degree = 1.0  # TODO: 1.0 is exact; a smaller value allows approximating

pm = generate_preset_pass_manager(3, backend=backend, approximation_degree=degree, seed_transpiler=12345)
print("ecr:", pm.run(qc).count_ops().get("ecr", 0))
