from qiskit import QuantumCircuit
from qiskit.circuit.library import TdgGate, TGate
from qiskit.transpiler import PassManager, generate_preset_pass_manager
from qiskit.transpiler.passes import InverseCancellation
from qiskit_ibm_runtime.fake_provider import FakeFez

with_pairs = QuantumCircuit(2)
with_pairs.h(0)
with_pairs.s(0)
with_pairs.sdg(0)
with_pairs.cx(0, 1)
with_pairs.h(1)
with_pairs.h(1)
with_pairs.x(1)

without_pairs = QuantumCircuit(2)
without_pairs.h(0)
without_pairs.cx(0, 1)
without_pairs.x(1)

fez = FakeFez()
pm_level0 = generate_preset_pass_manager(0, backend=fez, seed_transpiler=1)
# TODO: these pairs are not the ones in the circuit
pm_level0.pre_layout = PassManager([InverseCancellation([(TGate(), TdgGate())])])

gates_with = dict(pm_level0.run(with_pairs).count_ops())
gates_ref = dict(generate_preset_pass_manager(0, backend=fez, seed_transpiler=1).run(without_pairs).count_ops())
print("with pairs:", gates_with, "· without pairs:", gates_ref)
