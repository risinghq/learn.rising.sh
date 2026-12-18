from qiskit.quantum_info import SparsePauliOp


def measurement_bases(observable):
    """Return one basis string per group of qubit-wise commuting terms."""
    bases = []
    for group in observable.group_commuting(qubit_wise=True):
        letters = ["Z"] * observable.num_qubits
        for label in group.paulis.to_labels():
            for position, letter in enumerate(label):
                if letter != "I":
                    letters[position] = letter
        bases.append("".join(letters))
    return bases


ising = SparsePauliOp(["IIZZ", "IZZI", "ZZII", "IIIX", "IIXI", "IXII", "XIII"])
print(measurement_bases(ising))
