from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.executor_sampler import Sampler
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

backend = FakeManilaV2()
pm = generate_preset_pass_manager(backend=backend, optimization_level=1)

bell = QuantumCircuit(2, 2)
bell.h(0)
bell.cx(0, 1)
bell.measure([0, 1], [0, 1])
isa = pm.run(bell)

sampler = Sampler(mode=backend)
sampler.options.default_shots = 300
sampler.options.simulator.seed_simulator = 5
register = sampler.run([isa]).result()[0].data.c

# What the service would return: one hexadecimal per shot.
samples = [hex(int(bits, 2)) for bits in register.get_bitstrings()]


def decode(samples, n_bits):
    counts = {}
    for h in samples:
        bits = format(int(h, 16), "b")  # TODO: pad with zeros up to n_bits
        counts[bits] = counts.get(bits, 0) + 1
    return counts


expected = register.get_counts()
decoded = decode(samples, 2)
print(samples[:8], "…")
print(dict(sorted(decoded.items())))
