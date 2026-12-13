import qiskit.qasm3
from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

backend = FakeManilaV2()
pm = generate_preset_pass_manager(backend=backend, optimization_level=1)

bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
isa = pm.run(bell)


def estimator_body(isa, observable, options):
    pauli = dict(zip(observable.apply_layout(isa.layout).paulis.to_labels(), observable.coeffs.real.tolist()))
    return {
        "program_id": "estimator",
        "backend": "ibm_fez",
        "params": {"pubs": [[qiskit.qasm3.dumps(isa), pauli, None]], "options": options},
    }


zne_options = {"resilience": {"zne_mitigation": True, "zne": {"noise_factors": [1, 3, 5]}}}
body = estimator_body(isa, SparsePauliOp("ZZ"), zne_options)
print(body.get("params", {}).get("pubs", [[None, None]])[0][1:])
