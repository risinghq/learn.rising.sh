from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

fake = FakeManilaV2()
estimator = Estimator(fake, options={"resilience_level": 2})

# TODO: read the resilience level the Estimator has when you ask for nothing
default_level = estimator.options.resilience_level
print("resilience_level:", default_level)
print("measure_mitigation:", estimator.options.resilience.measure_mitigation)
print("zne_mitigation:", estimator.options.resilience.zne_mitigation)

# TODO: bet before reading the lines above: which level is it: 0, 1 or 2?
prediction = 2
