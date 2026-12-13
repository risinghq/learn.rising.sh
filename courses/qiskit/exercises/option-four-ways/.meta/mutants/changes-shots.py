from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.fake_provider import FakeManilaV2
from qiskit_ibm_runtime.options_models import EstimatorOptions

backend = FakeManilaV2()

by_class = Estimator(mode=backend, options=EstimatorOptions(default_precision=0.02))
by_dict = Estimator(mode=backend, options={"default_precision": 0.02})

by_attribute = Estimator(mode=backend)
by_attribute.options.default_precision = 0.02

by_update = Estimator(mode=backend)
by_update.options.update(default_precision=0.02, default_shots=1000)

untouched = Estimator(mode=backend)

for name, e in [("class", by_class), ("dict", by_dict), ("attribute", by_attribute), ("update", by_update)]:
    print(name, e.options.default_precision)

prediction = 1 / 64
