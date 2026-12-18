import math


def shots_to_submit(useful, readout_error, n_qubits):
    passes = (1 - readout_error) ** 2 + readout_error**2
    return math.floor(useful / passes**n_qubits)
