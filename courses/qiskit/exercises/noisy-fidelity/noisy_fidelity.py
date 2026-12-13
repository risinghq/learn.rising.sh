from qiskit import QuantumCircuit
from qiskit.circuit.library import DiagonalGate, grover_operator
from qiskit.quantum_info import Statevector, hellinger_fidelity
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer.noise import NoiseModel
from qiskit_aer.primitives import SamplerV2
from qiskit_ibm_runtime.fake_provider import FakePeekskill

backend = FakePeekskill()
noise = NoiseModel.from_backend(backend, thermal_relaxation=False)
SHOTS = 4000


def grover3():
    qc = QuantumCircuit(3)
    qc.h([0, 1, 2])
    qc = qc.compose(grover_operator(DiagonalGate([1] * 7 + [-1])))
    return qc


def fidelity(circuit, level):
    ideal = Statevector.from_instruction(circuit).probabilities_dict()
    measured = circuit.measure_all(inplace=False)
    # TODO: transpile `measured` at that level (seed_transpiler=0), simulate it with noise and compare with `ideal`
    return 0.0


print("level 3:", round(fidelity(grover3(), 3), 3))
