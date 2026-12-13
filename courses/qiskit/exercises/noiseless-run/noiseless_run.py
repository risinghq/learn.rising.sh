from qiskit.circuit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer import AerSimulator
from qiskit_ibm_runtime.executor_sampler import Sampler
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

fake_manila = FakeManilaV2()

measured_bell = QuantumCircuit(2)
measured_bell.h(0)
measured_bell.cx(0, 1)
measured_bell.measure_all()

backend = fake_manila  # TODO: change to AerSimulator()

local_isa = generate_preset_pass_manager(backend=backend, optimization_level=1).run(measured_bell)
local_sampler = Sampler(mode=backend, options={"simulator": {"seed_simulator": 42}})
local_counts = local_sampler.run([local_isa]).result()[0].data.meas.get_counts()
print(type(backend).__name__, local_counts)
