import math


def decay_probability(backend, qubit, seconds):
    return math.exp(-seconds / backend.qubit_properties(qubit).t1)
