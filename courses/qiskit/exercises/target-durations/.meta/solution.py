from qiskit.circuit import Measure, Parameter
from qiskit.circuit.library import CZGate, RZGate, SXGate, XGate
from qiskit.transpiler import InstructionProperties, Target


def timed_target(duration_1q, duration_cz):
    target = Target(num_qubits=3)
    theta = Parameter("θ")
    for gate in (RZGate(theta), SXGate(), XGate(), Measure()):
        target.add_instruction(
            gate,
            {(q,): InstructionProperties(duration=duration_1q, error=1e-4) for q in range(3)},
        )
    pairs = [(0, 1), (1, 2)]
    target.add_instruction(
        CZGate(), {pair: InstructionProperties(duration=duration_cz, error=1e-2) for pair in pairs}
    )
    return target
