from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez

backend = FakeFez()

qc = QuantumCircuit(3)
qc.h(0)
qc.ccx(0, 1, 2)


def is_isa(circuit, target):
    # TODO: walk circuit.data and ask the target about each instruction
    return False


isa = generate_preset_pass_manager(1, backend=backend, seed_transpiler=1).run(qc)
print("transpiled:", is_isa(isa, backend.target), "· original:", is_isa(qc, backend.target))
