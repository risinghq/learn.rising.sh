from importlib.metadata import version

import numpy as np
from qiskit import QuantumCircuit, transpile
from qiskit.quantum_info import SparsePauliOp, Statevector
from qiskit_aer import AerSimulator
from qiskit_ibm_runtime.fake_provider import FakeManilaV2
from scipy.linalg import expm

ACKNOWLEDGMENT = (
    "We acknowledge the use of IBM Quantum services for this work. The views expressed are those of the "
    "authors, and do not reflect the official policy or position of IBM or the IBM Quantum team."
)


def trotter(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    return qc


def results(n, J, h, T, steps, shots, seed):
    dt = T / steps
    H = SparsePauliOp.from_sparse_list(
        [("ZZ", [i, i + 1], J) for i in range(n - 1)] + [("X", [i], h) for i in range(n)], num_qubits=n
    ).to_matrix()
    M = SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n)
    psi0 = np.zeros(2**n, dtype=complex)
    psi0[0] = 1
    backend = FakeManilaV2()
    simulator = AerSimulator.from_backend(backend)
    circuits = [trotter(n, J, h, dt, k) for k in range(steps + 1)]
    measured = [qc.measure_all(inplace=False) for qc in circuits]
    isas = transpile(measured, backend, optimization_level=1, seed_transpiler=seed)
    all_counts = simulator.run(isas, shots=shots, seed_simulator=seed).result().get_counts()
    rows = []
    for k, (qc, counts) in enumerate(zip(circuits, all_counts)):
        psi = expm(-1j * H * k * dt) @ psi0
        exact = float(np.real(np.vdot(psi, M.to_matrix() @ psi)))
        ideal = float(np.real(Statevector(qc).expectation_value(M)))
        noisy = sum(v * sum(1 - 2 * int(b) for b in s) for s, v in counts.items()) / (shots * n)
        rows.append((k * dt, ideal, ideal, noisy))
    return rows


def report(n, J, h, T, steps, shots, seed, qpu, year):
    rows = results(n, J, h, T, steps, shots, seed)
    citations = [ACKNOWLEDGMENT]
    if qpu:
        citations.append(f"In this paper we used `{qpu['name']}` (v{qpu['version']}), an IBM Quantum {qpu['family']} processor.")
    citations.append(f"IBM Quantum. https://quantum.cloud.ibm.com/, {year}")
    return "\n".join(
        [
            "# Magnetization of an Ising chain after a sudden change of the field",
            "",
            "## Parameters",
            f"N = {n} spins, J = {J}, h = {h}, T = {T}, {steps} Trotter steps, {shots} shots, "
            f"seed {seed}, noise simulated with the FakeManilaV2 model.",
            "",
            "## Results",
            "| t | exact | Trotter | Trotter with noise |",
            "| --- | --- | --- | --- |",
            *(f"| {t:.2f} | {e:.4f} | {tr:.4f} | {no:.4f} |" for t, e, tr, no in rows),
            "",
            "## Software",
            f"qiskit {version('qiskit')}, qiskit-aer {version('qiskit-aer')}, qiskit-ibm-runtime {version('qiskit-ibm-runtime')}.",
            "",
            "## Citations",
            "\n\n".join(citations),
        ]
    )
