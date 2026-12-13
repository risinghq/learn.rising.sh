def labels(terms, n):
    result = {}
    for pauli, qubits, coeff in terms:
        letters = ["I"] * n
        for letter, qubit in zip(pauli, qubits):
            letters[qubit] = letter
        result["".join(letters)] = float(coeff)
    return result
