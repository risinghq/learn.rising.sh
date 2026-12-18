def measurement_bases(observable):
    bases = []
    for group in observable.group_commuting():
        letters = ["Z"] * observable.num_qubits
        for label in group.paulis.to_labels():
            for position, letter in enumerate(label):
                if letter != "I":
                    letters[position] = letter
        bases.append("".join(letters))
    return bases
