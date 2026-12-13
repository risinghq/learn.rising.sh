import itertools

import numpy as np
from qiskit import QuantumCircuit
from qiskit_aer import AerSimulator
from qiskit_aer.noise import NoiseModel, ReadoutError
from qiskit_aer.primitives import SamplerV2


def trotter(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    return qc


def readout_noise():
    noise = NoiseModel()
    noise.add_all_qubit_readout_error(ReadoutError([[0.95, 0.05], [0.15, 0.85]]))
    return noise


def measure(circuits, shots):
    sampler = SamplerV2(options={"backend_options": {"noise_model": readout_noise(), "seed_simulator": 3}})
    return [r.data.meas.get_counts() for r in sampler.run([(c, None, shots) for c in circuits]).result()]


def with_flip(qc, flip):
    out = qc.copy()
    for i, b in enumerate(flip):
        if b:
            out.x(i)
    out.measure_all()
    return out


def magnetization(counts, n, flip):
    total_shots = sum(counts.values())
    total = 0
    for bits, times in counts.items():
        for i in range(n):
            sign = 1 - 2 * int(bits[n - 1 - i])
            total += times * (-sign if flip[i] else sign)
    return total / (n * total_shots)


def trex(n, J, h, dt, steps, shots):
    flips = list(itertools.product([0, 1], repeat=n))
    base = trotter(n, J, h, dt, steps)
    counts_tw = measure([with_flip(base, f) for f in flips], shots)
    counts_cal = measure([with_flip(QuantumCircuit(n), f) for f in flips], shots)
    m_tw = [magnetization(c, n, f) for c, f in zip(counts_tw, flips)]
    m_cal = [magnetization(c, n, f) for c, f in zip(counts_cal, flips)]
    return float(np.mean(m_tw) / np.mean(m_cal))
