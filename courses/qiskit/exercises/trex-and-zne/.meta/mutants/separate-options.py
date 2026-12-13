from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

fake = FakeManilaV2()
estimator = Estimator(fake, options={"resilience_level": 0})
options = Estimator(fake, options={"resilience_level": 0}).options

options.resilience.measure_mitigation = True
options.resilience.zne_mitigation = True
options.resilience.zne.noise_factors = (1, 3, 5)

r = options.resilience
print("level:", options.resilience_level)
print("TREX:", r.measure_mitigation, "· ZNE:", r.zne_mitigation, "· factors:", r.zne.noise_factors)
