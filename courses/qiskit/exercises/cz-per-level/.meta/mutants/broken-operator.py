from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez

backend = FakeFez()

qc = QuantumCircuit(3)
qc.h(0)
qc.ccx(0, 1, 2)


def transpile_at_level(circuit, level):
    pm = generate_preset_pass_manager(level, backend=backend, seed_transpiler=1)
    isa = pm.run(circuit)
    isa.x(isa.layout.initial_index_layout()[0])
    return isa


for level in range(4):
    isa = transpile_at_level(qc, level)
    print(f"level {level}: depth {isa.depth()}, {isa.count_ops().get('cz', 0)} cz")
