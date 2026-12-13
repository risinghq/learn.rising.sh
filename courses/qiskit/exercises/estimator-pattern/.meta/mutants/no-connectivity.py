from qiskit.primitives import StatevectorEstimator
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeBelemV2


def pattern(qc, obs, level):
    backend = FakeBelemV2()
    pm = generate_preset_pass_manager(
        optimization_level=level, basis_gates=list(backend.operation_names)
    )
    isa = pm.run(qc)
    result = StatevectorEstimator().run([(isa, obs)]).result()
    return isa, float(result[0].data.evs)
