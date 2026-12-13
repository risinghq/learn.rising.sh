from qiskit.circuit import Measure, Parameter
from qiskit.circuit.library import CZGate, RZGate, SXGate, XGate
from qiskit.transpiler import InstructionProperties, Target


def create_target(pairs):
    target = Target(num_qubits=3)
    theta = Parameter("θ")
    for gate in (RZGate(theta), SXGate(), XGate()):
        target.add_instruction(gate, {(q,): InstructionProperties(error=1e-4) for q in range(3)})
    # TODO: add Measure() on the three qubits and the CZ only on the given pairs.
    return target
