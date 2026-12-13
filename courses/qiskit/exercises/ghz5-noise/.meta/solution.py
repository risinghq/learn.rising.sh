from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.executor_sampler import Sampler
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

backend = FakeManilaV2()
pm = generate_preset_pass_manager(backend=backend, optimization_level=1)

ghz = QuantumCircuit(5)
ghz.h(0)
for i in range(4):
    ghz.cx(i, i + 1)
ghz.measure_all()
isa = pm.run(ghz)

sampler = Sampler(mode=backend)
sampler.options.default_shots = 4000
sampler.options.simulator.seed_simulator = 11
counts = sampler.run([isa]).result()[0].data.meas.get_counts()

# TODO: count the shots that gave 00000 or 11111
ideal = counts.get("00000", 0) + counts.get("11111", 0)
noise_fraction = 1 - ideal / sum(counts.values())
print(f"{noise_fraction:.1%} of the shots have a flipped bit")

# TODO: bet before you look at the line above: 1%, 20% or 60%?
prediction = 0.2
