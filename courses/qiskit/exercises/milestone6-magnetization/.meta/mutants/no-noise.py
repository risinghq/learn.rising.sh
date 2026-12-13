from qiskit import QuantumCircuit
from qiskit_aer import AerSimulator
from qiskit_aer.primitives import SamplerV2


def trotter(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    return qc


def measured_magnetization(n, J, h, dt, steps, shots):
    qc = trotter(n, J, h, dt, steps)
    qc.measure_all()
    sampler = SamplerV2(options={"backend_options": {"seed_simulator": 3}})
    counts = sampler.run([(qc, None, shots)]).result()[0].data.meas.get_counts()
    total = 0
    for bits, times in counts.items():
        for i in range(n):
            total += times * (1 - 2 * int(bits[n - 1 - i]))
    return total / (n * shots)
