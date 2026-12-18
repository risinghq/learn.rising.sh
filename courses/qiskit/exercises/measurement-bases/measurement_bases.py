from qiskit.quantum_info import SparsePauliOp


def measurement_bases(observable):
    """Return one basis string per group of qubit-wise commuting terms."""
    # TODO: one merged label per group, with Z where no term acts
    return []


ising = SparsePauliOp(["IIZZ", "IZZI", "ZZII", "IIIX", "IIXI", "IXII", "XIII"])
print(measurement_bases(ising))
