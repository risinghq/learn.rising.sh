from itertools import combinations

from qiskit.circuit import Measure, Parameter
from qiskit.circuit.library import CZGate, RZGate, SXGate, XGate
from qiskit.transpiler import InstructionProperties, Target


def create_target(pairs):
    target = Target(num_qubits=3)
    theta = Parameter("θ")
    for gate in (RZGate(theta), SXGate(), XGate(), Measure()):
        target.add_instruction(gate, {(q,): InstructionProperties(error=1e-4) for q in range(3)})
    target.add_instruction(
        CZGate(), {pair: InstructionProperties(error=1e-2) for pair in combinations(range(3), 2)}
    )
    return target
