import numpy as np
from qiskit.circuit import Parameter, QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime import Executor
from qiskit_ibm_runtime.fake_provider import FakeManilaV2
from qiskit_ibm_runtime.quantum_program import QuantumProgram
from samplomatic import build
from samplomatic.transpiler import generate_boxing_pass_manager

backend = FakeManilaV2()
SHOTS = 256
rng = np.random.default_rng(3)

# A 3-qubit GHZ state with two parameters: ideally only 000 and 111 come out.
circuit = QuantumCircuit(3)
circuit.h(0)
circuit.cx(0, 1)
circuit.cx(1, 2)
circuit.rz(Parameter("theta"), 0)
circuit.rz(Parameter("phi"), 1)
circuit.measure_all()

pm = generate_preset_pass_manager(backend=backend, optimization_level=0)

pm_boxes = generate_preset_pass_manager(backend=backend, optimization_level=0)
pm_boxes.post_scheduling = generate_boxing_pass_manager(enable_gates=True, enable_measures=True)
template, samplex = build(pm_boxes.run(circuit))

program = QuantumProgram(shots=SHOTS)
program.append_samplex_item(
    template,
    samplex=samplex,
    samplex_arguments={"parameter_values": rng.random((4, 2))},
    shape=(2, 4),
)
item = Executor(mode=backend, options={"simulator": {"seed_simulator": 3}}).run(program).result()[0]


def undo_flips(item):
    return item["meas"]   # TODO: fix the inversions with measurement_flips.meas


def ghz_fraction(bits):
    total = bits.sum(axis=-1)
    return float(np.mean((total == 0) | (total == bits.shape[-1])))


print(f"before: {ghz_fraction(item['meas']):.0%}, after: {ghz_fraction(undo_flips(item)):.0%}")
