import math


def shots_to_submit(useful, readout_error, n_qubits):
    # TODO: divide by the fraction of shots that `node` keeps
    return math.ceil(useful)
