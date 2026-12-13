import json

import qiskit.qasm3
from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

backend = FakeManilaV2()
pm = generate_preset_pass_manager(backend=backend, optimization_level=1)

bell = QuantumCircuit(2, 2)
bell.h(0)
bell.cx(0, 1)
bell.measure([0, 1], [0, 1])
isa = pm.run(bell)

qasm = qiskit.qasm3.dumps(isa)

# TODO: the second element of the PUB holds the parameter values; this circuit has none.
# Bet which value it carries: None, {} or [].
parameters = {}
prediction = "{}"

sampler_body = {
    "program_id": "sampler",
    "backend": "ibm_fez",
    "params": {"pubs": [[qasm, parameters, 500]]},
}
print(json.dumps(sampler_body["params"]["pubs"][0][1:]))

