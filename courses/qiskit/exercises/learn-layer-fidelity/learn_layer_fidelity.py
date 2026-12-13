import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import DensityMatrix, PauliLindbladMap, QubitSparsePauli, SparsePauliOp
from qiskit_aer.noise import depolarizing_error


def zz_after(d, lam=0.03):
    """Exact ⟨ZZ⟩ after d layers (two CX each) with depolarizing noise lam on every CX."""
    rho = DensityMatrix.from_label("00")
    channel = depolarizing_error(lam, 2).to_quantumchannel()
    cx = QuantumCircuit(2)
    cx.cx(0, 1)
    for _ in range(2 * d):
        rho = rho.evolve(cx).evolve(channel)
    return float(rho.expectation_value(SparsePauliOp("ZZ")).real)


depths = [1, 2, 4, 8]
measured = [zz_after(d) for d in depths]
print("⟨ZZ⟩ for d = 1, 2, 4, 8:", [round(m, 4) for m in measured])


def learn_fidelity(ds, values):
    f = 1.0  # TODO: fit ln⟨ZZ⟩ = d · ln f with np.polyfit and return f
    return f


learned_f = learn_fidelity(depths, measured)
rate = 0.0  # TODO: r = -ln(f) / 2
learned_model = PauliLindbladMap.from_list([("XI", rate)])
zz_fidelity = learned_model.pauli_fidelity(QubitSparsePauli.from_label("ZZ"))
print(f"f = {learned_f:.5f} · r = {rate:.5f} · fidelity of ZZ in the model: {zz_fidelity:.5f}")
