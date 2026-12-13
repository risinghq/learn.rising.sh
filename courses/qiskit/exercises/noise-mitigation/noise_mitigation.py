from qiskit.circuit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

fake_manila = FakeManilaV2()

bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)

isa_state = generate_preset_pass_manager(backend=fake_manila, optimization_level=1).run(bell)
zz = SparsePauliOp("ZZ").apply_layout(isa_state.layout)


def ev_zz(mitigate):
    estimator = Estimator(mode=fake_manila, options={"simulator": {"seed_simulator": 1}})
    # TODO: turn estimator.options.resilience.measure_mitigation on or off according to `mitigate`
    return float(estimator.run([(isa_state, zz)]).result()[0].data.evs)


unmitigated, mitigated = ev_zz(False), ev_zz(True)
print(f"unmitigated {unmitigated:.3f} · mitigated {mitigated:.3f}")
