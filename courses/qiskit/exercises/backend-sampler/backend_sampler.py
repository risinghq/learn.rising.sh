from qiskit import QuantumCircuit
from qiskit.primitives import BackendSamplerV2, StatevectorSampler
from qiskit.providers.fake_provider import GenericBackendV2
from qiskit.transpiler import generate_preset_pass_manager

measured_bell = QuantumCircuit(2)
measured_bell.h(0)
measured_bell.cx(0, 1)
measured_bell.measure_all()

backend = GenericBackendV2(2, seed=1)
isa_bell = generate_preset_pass_manager(1, backend=backend).run(measured_bell)

sampler = StatevectorSampler(seed=3)   # TODO: change this line to BackendSamplerV2(backend=backend)

backend_counts = sampler.run([isa_bell], shots=1024).result()[0].data.meas.get_counts()
print(type(sampler).__name__, backend_counts)
