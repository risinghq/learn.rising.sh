def decay_probability(backend, qubit, seconds):
    return seconds / backend.qubit_properties(qubit).t1
