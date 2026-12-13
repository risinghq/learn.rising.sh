from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.executor_sampler import Sampler
from qiskit_ibm_runtime.fake_provider import FakeManilaV2


def trotter(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    return qc


def magnetization(counts, n):
    shots = sum(counts.values())
    total = sum(
        count * sum(1 if bit == "0" else -1 for bit in bitstring)
        for bitstring, count in counts.items()
    )
    return total / (n * shots)


def magnetization_from_counts(n, J, h, dt, steps, shots):
    backend = FakeManilaV2()
    qc = trotter(n, J, h, dt, steps)
    qc.measure_all()
    isa = generate_preset_pass_manager(1, backend=backend, seed_transpiler=1).run(qc)
    sampler = Sampler(mode=backend)
    sampler.options.simulator.seed_simulator = 3
    counts = sampler.run([isa], shots=shots).result()[0].data.meas.get_counts()
    return magnetization(counts, n)
