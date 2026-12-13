from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez

backend = FakeFez()

qc = QuantumCircuit(3)
qc.h(0)
qc.ccx(0, 1, 2)


def is_isa(circuit, target):
    for inst in circuit.data:
        qubits = tuple(circuit.find_bit(q).index for q in inst.qubits)
        if inst.operation.name == "measure" or not target.instruction_supported(inst.operation.name, qubits):
            return False
    return True


isa = generate_preset_pass_manager(1, backend=backend, seed_transpiler=1).run(qc)
print("transpiled:", is_isa(isa, backend.target), "· original:", is_isa(qc, backend.target))
