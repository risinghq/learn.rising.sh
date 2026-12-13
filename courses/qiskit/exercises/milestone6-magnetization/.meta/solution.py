from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer import AerSimulator
from qiskit_aer.primitives import SamplerV2
from qiskit_ibm_runtime.fake_provider import FakeManilaV2


def trotter(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    return qc


def measured_magnetization(n, J, h, dt, steps, shots):
    backend = AerSimulator.from_backend(FakeManilaV2())
    pm = generate_preset_pass_manager(1, backend=backend, seed_transpiler=1)
    qc = trotter(n, J, h, dt, steps)
    qc.measure_all()
    sampler = SamplerV2.from_backend(backend, options={"backend_options": {"seed_simulator": 3}})
    counts = sampler.run([(pm.run(qc), None, shots)]).result()[0].data.meas.get_counts()
    total = 0
    for bits, times in counts.items():
        for i in range(n):
            total += times * (1 - 2 * int(bits[n - 1 - i]))
    return total / (n * shots)
