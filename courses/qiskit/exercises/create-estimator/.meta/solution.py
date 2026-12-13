from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

backend = FakeManilaV2()


def create_estimator(profile):
    estimator = Estimator(mode=backend)
    estimator.options.default_shots = 4000
    if profile == "raw":
        estimator.options.resilience_level = 0
        estimator.options.dynamical_decoupling.enable = False
        estimator.options.twirling.enable_gates = False
        estimator.options.twirling.enable_measure = False
    else:
        estimator.options.dynamical_decoupling.enable = True
        estimator.options.dynamical_decoupling.sequence_type = "XY4"
        estimator.options.twirling.enable_gates = True
        estimator.options.twirling.enable_measure = True
    return estimator


for profile in ("raw", "protected"):
    options = create_estimator(profile).options
    print(profile, options.resilience_level, options.dynamical_decoupling.enable, options.twirling.enable_gates)
