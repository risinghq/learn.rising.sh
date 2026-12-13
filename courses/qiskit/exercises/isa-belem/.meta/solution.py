from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeBelemV2


def to_isa(qc):
    pm = generate_preset_pass_manager(optimization_level=1, backend=FakeBelemV2())
    return pm.run(qc)
