from qiskit import QuantumCircuit
from qiskit.circuit.library import CXGate, HGate
from qiskit.quantum_info import Statevector
from qiskit.transpiler import CouplingMap, generate_preset_pass_manager


def bell():
    qc = QuantumCircuit(2)
    qc.append(HGate(), [0])
    qc.append(CXGate(), [0, 1])
    return qc


def probabilities(qc):
    return dict(Statevector(qc).probabilities_dict())


def to_basis(qc):
    pm = generate_preset_pass_manager(
        optimization_level=1,
        basis_gates=["rz", "sx", "cz"],
        coupling_map=CouplingMap.from_line(qc.num_qubits),
    )
    return pm.run(qc)
