from qiskit_ibm_runtime.options_models import EstimatorOptions


def options_as_dict(shots):
    options = EstimatorOptions()
    return options.model_dump()
