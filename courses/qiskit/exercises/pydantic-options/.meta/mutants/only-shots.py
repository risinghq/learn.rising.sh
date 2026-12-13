from qiskit_ibm_runtime.options_models import EstimatorOptions


def options_as_dict(shots):
    options = EstimatorOptions()
    options.default_shots = shots
    return {"default_shots": options.default_shots}
