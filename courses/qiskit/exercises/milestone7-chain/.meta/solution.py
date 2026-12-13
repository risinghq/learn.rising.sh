from qiskit import QuantumCircuit
from qiskit.providers.fake_provider import GenericBackendV2
from qiskit.transpiler import generate_preset_pass_manager


def chain(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for q in range(1, n - 1, 2):
            qc.rzz(2 * J * dt, q, q + 1)
        for q in range(0, n - 1, 2):
            qc.rzz(2 * J * dt, q, q + 1)
        for q in range(n):
            qc.rx(2 * h * dt, q)
    return qc


def transpile_chain(n, J, h, dt, steps, fractional):
    base = ["cz", "rz", "sx", "x"] + (["rx", "rzz"] if fractional else [])
    backend = GenericBackendV2(n, basis_gates=base, seed=1)
    pm = generate_preset_pass_manager(3, backend=backend, scheduling_method="alap", seed_transpiler=1)
    return pm.run(chain(n, J, h, dt, steps))
