import math


def decay_probability(backend, qubit, seconds):
    return 1 - math.exp(-seconds / backend.qubit_properties(qubit).t2)
