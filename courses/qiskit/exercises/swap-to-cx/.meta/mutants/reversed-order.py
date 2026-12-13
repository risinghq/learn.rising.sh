from qiskit import QuantumCircuit
from qiskit.circuit import QuantumRegister
from qiskit.circuit.library import CXGate, SwapGate
from qiskit.dagcircuit import DAGCircuit
from qiskit.transpiler import PassManager
from qiskit.transpiler.basepasses import TransformationPass


class SwapToCx(TransformationPass):
    def run(self, dag):
        for node in dag.op_nodes():
            if node.name != "swap" or dag.find_bit(node.qargs[0]).index > dag.find_bit(node.qargs[1]).index:
                continue
            mini = DAGCircuit()
            reg = QuantumRegister(2)
            mini.add_qreg(reg)
            for a, b in ((0, 1), (1, 0), (0, 1)):
                mini.apply_operation_back(CXGate(), [reg[a], reg[b]])
            dag.substitute_node_with_dag(node, mini)
        return dag


qc = QuantumCircuit(3)
qc.h(0)
qc.swap(0, 1)
qc.cx(1, 2)
qc.swap(1, 2)
print(dict(PassManager([SwapToCx()]).run(qc).count_ops()))
