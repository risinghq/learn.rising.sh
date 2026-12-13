from qiskit import QuantumCircuit
from qiskit.transpiler import PassManager
from qiskit.transpiler.passes import Collect2qBlocks, ConsolidateBlocks, UnitarySynthesis

ion_gates = ["rx", "ry", "rxx"]
translate = PassManager([
    Collect2qBlocks(),
    ConsolidateBlocks(basis_gates=ion_gates),
    # TODO: the pass that writes each unitary with `ion_gates` is missing
])

hcx_circuit = QuantumCircuit(2)
hcx_circuit.h(0)
hcx_circuit.cx(0, 1)
hcx_circuit.cx(1, 0)
print(sorted(translate.run(hcx_circuit).count_ops()))
