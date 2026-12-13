from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

backend = FakeManilaV2()


def create_estimator(profile):
    estimator = Estimator(mode=backend)
    estimator.options.default_shots = 4000
    if profile == "raw":
        pass   # TODO: no mitigation or suppression
    else:
        pass   # TODO: XY4 decoupling and gate and measurement twirling
    return estimator


for profile in ("raw", "protected"):
    options = create_estimator(profile).options
    print(profile, options.resilience_level, options.dynamical_decoupling.enable, options.twirling.enable_gates)
