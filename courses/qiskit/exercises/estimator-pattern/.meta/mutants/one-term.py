from qiskit.primitives import StatevectorEstimator
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeBelemV2


def pattern(qc, obs, level):
    pm = generate_preset_pass_manager(optimization_level=level, backend=FakeBelemV2())
    isa = pm.run(qc)
    isa_obs = obs[0].apply_layout(isa.layout)
    result = StatevectorEstimator().run([(isa, isa_obs)]).result()
    return isa, float(result[0].data.evs)
