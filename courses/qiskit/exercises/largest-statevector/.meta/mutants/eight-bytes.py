def largest_statevector(memory):
    qubits = 1
    while 8 * 2 ** (qubits + 1) <= memory:
        qubits += 1
    return qubits
