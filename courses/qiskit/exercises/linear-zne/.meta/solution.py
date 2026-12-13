import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import DensityMatrix, SparsePauliOp
from qiskit_aer.noise import depolarizing_error


def fold(qc, k):
    """Global folding U (U† U)^k: same ideal operation, noise factor 2k + 1."""
    out = qc.copy()
    for _ in range(k):
        out.compose(qc.inverse(), inplace=True)
        out.compose(qc, inplace=True)
    return out


def expectation(qc, lam, obs):
    """Exact expectation value if each CX suffers depolarizing noise lam (density matrix)."""
    rho = DensityMatrix.from_label("0" * qc.num_qubits)
    channel = depolarizing_error(lam, 2).to_quantumchannel()
    for inst in qc.data:
        qubits = [qc.find_bit(q).index for q in inst.qubits]
        rho = rho.evolve(inst.operation, qubits)
        if inst.operation.name == "cx":
            rho = rho.evolve(channel, qubits)
    return float(rho.expectation_value(obs).real)


ghz = QuantumCircuit(4)
ghz.h(0)
for q in range(3):
    ghz.cx(q, q + 1)
observable = SparsePauliOp("ZIIZ")
lam = 0.02

factors = [1, 3, 5]
values = [expectation(fold(ghz, (f - 1) // 2), lam, observable) for f in factors]
print("values at factor 1, 3, 5:", np.round(values, 4))

# TODO: fit a line to (factors, values) and take its value at factor 0
linear_zne = float(np.polyfit(factors, values, 1)[1])
print(f"unmitigated: {values[0]:.4f} · linear ZNE: {linear_zne:.4f} · ideal: 1")

# TODO: bet before reading the line above: "reaches 1", "overshoots" or "falls short"
prediction = "falls short"
