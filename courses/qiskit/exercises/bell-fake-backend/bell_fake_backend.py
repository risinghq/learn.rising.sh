from qiskit.circuit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.executor_sampler import Sampler
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

fake_manila = FakeManilaV2()

measured_bell = QuantumCircuit(2)
measured_bell.h(0)
measured_bell.cx(0, 1)
measured_bell.measure_all()

isa_bell = generate_preset_pass_manager(backend=fake_manila, optimization_level=1).run(measured_bell)
fake_sampler = Sampler(mode=fake_manila, options={"simulator": {"seed_simulator": 42}})
fake_counts = fake_sampler.run([isa_bell]).result()[0].data.meas.get_counts()

bet = None  # TODO: your bet: how many shots does the Sampler run by default?
# check it with print(sum(fake_counts.values()), fake_counts)
