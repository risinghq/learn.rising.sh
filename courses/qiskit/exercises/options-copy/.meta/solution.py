from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

backend = FakeManilaV2()
pm = generate_preset_pass_manager(backend=backend, optimization_level=1)
bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
isa_bell = pm.run(bell)
zz = SparsePauliOp("ZZ").apply_layout(isa_bell.layout)


def measure_zz(estimator):
    """Return the standard error of ⟨ZZ⟩ of the Bell state with the Estimator it receives."""
    estimator.options.simulator.seed_simulator = 7
    return float(estimator.run([(isa_bell, zz)]).result()[0].data.stds)


# `est` must use 5000 shots.
opts = {"default_shots": 100}
est = Estimator(mode=backend, options=opts)
est.options.default_shots = 5000

error = measure_zz(est)
print("default_shots =", est.options.default_shots, "· ⟨ZZ⟩ error =", round(error, 4))
