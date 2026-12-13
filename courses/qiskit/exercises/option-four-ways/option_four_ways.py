from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.fake_provider import FakeManilaV2
from qiskit_ibm_runtime.options_models import EstimatorOptions

backend = FakeManilaV2()

by_class = Estimator(mode=backend, options=EstimatorOptions(default_precision=0.02))
by_dict = Estimator(mode=backend, options={"default_precision": 0.02})

# TODO: set default_precision = 0.02 by assigning an attribute of the options
by_attribute = Estimator(mode=backend)

# TODO: set default_precision = 0.02 with the update method of the options
by_update = Estimator(mode=backend)

untouched = Estimator(mode=backend)

for name, e in [("class", by_class), ("dict", by_dict), ("attribute", by_attribute), ("update", by_update)]:
    print(name, e.options.default_precision)

# TODO: bet what default_precision is in `untouched`
prediction = None
