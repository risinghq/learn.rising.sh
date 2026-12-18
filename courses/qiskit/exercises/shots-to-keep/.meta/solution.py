import math


def shots_to_submit(useful, readout_error, n_qubits):
    passes = (1 - readout_error) ** 2 + readout_error**2
    return math.ceil(useful / passes**n_qubits)
