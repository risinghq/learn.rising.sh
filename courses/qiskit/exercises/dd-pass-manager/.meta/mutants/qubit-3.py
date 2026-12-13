from qiskit import QuantumCircuit
from qiskit.circuit.library import XGate
from qiskit.providers.fake_provider import GenericBackendV2
from qiskit.transpiler import PassManager, generate_preset_pass_manager
from qiskit.transpiler.passes.scheduling import ALAPScheduleAnalysis, PadDynamicalDecoupling

backend5 = GenericBackendV2(5, seed=1)
target = backend5.target

ghz5 = QuantumCircuit(5)
ghz5.h(0)
ghz5.cx(0, range(1, 5))
scheduled = generate_preset_pass_manager(
    1, backend=backend5, scheduling_method="asap", seed_transpiler=1234
).run(ghz5)

dd_pm = PassManager([
    ALAPScheduleAnalysis(target=target),
    PadDynamicalDecoupling(qubits=[3], target=target, dd_sequence=[XGate(), XGate()]),
])
with_dd = dd_pm.run(scheduled)
print("x before:", scheduled.count_ops().get("x", 0), "· x after:", with_dd.count_ops().get("x", 0))
