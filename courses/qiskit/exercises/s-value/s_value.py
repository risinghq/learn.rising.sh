import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit import Parameter
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

backend = FakeManilaV2()
pm = generate_preset_pass_manager(backend=backend, optimization_level=1)

# A Bell state with an RY(θ) rotation on qubit 0, measured with four observables.
theta = Parameter("θ")
chsh = QuantumCircuit(2)
chsh.h(0)
chsh.cx(0, 1)
chsh.ry(theta, 0)
isa = pm.run(chsh)

angles = np.linspace(0, 2 * np.pi, 13)
ops = [[SparsePauliOp(p).apply_layout(isa.layout)] for p in ["ZZ", "ZX", "XZ", "XX"]]

estimator = Estimator(mode=backend)
estimator.options.default_shots = 300
estimator.options.simulator.seed_simulator = 7

# evs has shape (4, 13): rows ZZ, ZX, XZ, XX; columns, the 13 angles.
evs_chsh = estimator.run([(isa, ops, [[t] for t in angles])]).result()[0].data.evs


def S_value(evs):
    return np.zeros(evs.shape[1])   # TODO: combine the four rows with the signs of S


S = np.asarray(S_value(evs_chsh))
print(f"max |S|: {np.abs(S).max():.2f}")
