from qiskit_aer.noise import NoiseModel, ReadoutError


def readout_model(p01, p10):
    noise = NoiseModel()
    noise.add_all_qubit_readout_error(ReadoutError([[1 - p10, p10], [p01, 1 - p01]]))
    return noise
