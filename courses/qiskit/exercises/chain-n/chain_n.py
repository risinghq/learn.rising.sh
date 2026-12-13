from qiskit.circuit import Measure, Parameter
from qiskit.circuit.library import CZGate, RZGate, SXGate, XGate
from qiskit.transpiler import InstructionProperties, Target


def chain(n):
    target = Target(f"chain of {n}", num_qubits=n)
    target.add_instruction(RZGate(Parameter("t")), {(q,): None for q in range(n)})
    # TODO: add `sx`, `x` and `measure` on every qubit
    # TODO: add `cz` only between neighbors: (0, 1), (1, 2)...
    return target


print(sorted(chain(4).operation_names))
