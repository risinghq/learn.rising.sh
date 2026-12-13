from qiskit import QuantumCircuit
from qiskit.circuit import Measure, Parameter
from qiskit.circuit.library import CZGate, RZGate, SXGate, XGate
from qiskit.transpiler import InstructionProperties, Target, generate_preset_pass_manager

cz_errors = {
    (0, 1): 5e-3,
    (1, 2): 1e-4,  # TODO: this pair is broken
    (2, 3): 5e-3,
    (3, 0): 5e-3,
}

ring = Target("ring of 4", num_qubits=4)
ring.add_instruction(RZGate(Parameter("t")), {(q,): InstructionProperties(error=0.0, duration=0.0) for q in range(4)})
for gate in (XGate(), SXGate(), Measure()):
    ring.add_instruction(gate, {(q,): None for q in range(4)})
ring.add_instruction(CZGate(), {pair: InstructionProperties(error=e) for pair, e in cz_errors.items()})

bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
isa = generate_preset_pass_manager(3, target=ring, seed_transpiler=1).run(bell)
print("two-qubit pairs used:", [tuple(isa.find_bit(q).index for q in i.qubits) for i in isa.data if i.operation.num_qubits == 2])
