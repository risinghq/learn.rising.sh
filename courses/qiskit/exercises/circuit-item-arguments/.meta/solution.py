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

# TODO: 10 configurations of the 2 parameters: a matrix of random numbers
arguments = rng.random((10, 2))

program = QuantumProgram(shots=SHOTS)
program.append_circuit_item(pm.run(circuit), circuit_arguments=arguments)
result = Executor(mode=backend, options={"simulator": {"seed_simulator": 3}}).run(program).result()
shape = result[0]["meas"].shape
print("shape of meas:", shape)

# TODO: bet what `shape` is: the sweep axes, then shots and bits.
prediction = (10, 256, 3)
