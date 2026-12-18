def pauli_through_gates(label, gates):
    """Return the signed Pauli label U P U† after the gates, qubit 0 on the right."""
    # TODO: track an X bit, a Z bit and a sign through h, s and cx
    return label


circuit = [("h", [0]), ("cx", [0, 1]), ("cx", [1, 2]), ("s", [2]), ("h", [2])]
for row in ["IIZ", "IZI", "ZII"]:
    print(row, "->", pauli_through_gates(row, circuit))
