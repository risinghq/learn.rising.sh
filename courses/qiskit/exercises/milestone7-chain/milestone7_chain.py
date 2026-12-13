from qiskit import QuantumCircuit
from qiskit.providers.fake_provider import GenericBackendV2
from qiskit.transpiler import generate_preset_pass_manager


def chain(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        pass  # TODO: the rzz gates of the odd links, then those of the even links
        for q in range(n):
            qc.rx(2 * h * dt, q)
    return qc


def transpile_chain(n, J, h, dt, steps, fractional):
    base = ["cz", "rz", "sx", "x"]  # TODO: with fractional, the backend also accepts rx and rzz
    backend = GenericBackendV2(n, basis_gates=base, seed=1)
    pm = generate_preset_pass_manager(3, backend=backend, scheduling_method="alap", seed_transpiler=1)
    return pm.run(chain(n, J, h, dt, steps))
