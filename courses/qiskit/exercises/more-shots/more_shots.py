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
isa = pm.run(bell)
zz = SparsePauliOp("ZZ").apply_layout(isa.layout)


def measure_zz(shots):
    """Return ⟨ZZ⟩ of the Bell state and its standard error for that number of shots."""
    estimator = Estimator(mode=backend)
    estimator.options.default_shots = shots
    estimator.options.simulator.seed_simulator = 7
    data = estimator.run([(isa, zz)]).result()[0].data
    return float(data.evs), float(data.stds)


shots = 1000   # TODO: try other values
valor, error = measure_zz(shots)
print(f"{shots} shots -> ⟨ZZ⟩ = {valor:.3f} ± {error:.4f}")
