from qiskit import QuantumCircuit
from qiskit.transpiler import PassManager
from qiskit.transpiler.basepasses import AnalysisPass


class CountTwoQubitGates(AnalysisPass):
    def run(self, dag):
        pass  # TODO: count the two-qubit gates and store the number in self.property_set["n2q"]


qc = QuantumCircuit(3)
qc.h(0)
qc.cx(0, 1)
qc.cz(1, 2)
qc.swap(0, 2)
pm = PassManager([CountTwoQubitGates()])
pm.run(qc)
print("n2q:", pm.property_set.get("n2q"))
