import json

import qiskit.qasm3
from qiskit.quantum_info import SparsePauliOp

from estimator_body import estimator_body, isa

OPTIONS = {"resilience": {"zne_mitigation": True, "zne": {"noise_factors": [1, 3, 5]}}}


def body(labels, coefficients):
    observable = SparsePauliOp(labels, coefficients)
    return json.loads(json.dumps(estimator_body(isa, observable, OPTIONS)))


def test_body_of_zz_carries_the_observable_iiizz_with_coefficient_1():
    pub = body(["ZZ"], [1.0])["params"]["pubs"][0]
    assert pub[1] == {"IIIZZ": 1.0}, f"With observable = ZZ the PUB carries the observable {pub[1]}."


def test_program_id_backend_options_and_circuit_are_in_place():
    result = body(["ZZ"], [1.0])
    pub = result["params"]["pubs"][0]
    assert result["program_id"] == "estimator" and result["backend"] == "ibm_fez", (
        f"With observable = ZZ the body has program_id {result.get('program_id')} and backend {result.get('backend')}."
    )
    assert result["params"]["options"] == OPTIONS, (
        f"With observable = ZZ the options are {result['params']['options']}."
    )
    assert qiskit.qasm3.loads(pub[0]).num_qubits >= 2 and pub[2] is None, (
        "With observable = ZZ the circuit or the parameters of the PUB are not the expected ones."
    )


def test_several_terms():
    pub = body(["ZZ", "XX"], [0.5, -1.0])["params"]["pubs"][0]
    assert pub[1] == {"IIIZZ": 0.5, "IIIXX": -1.0}, (
        f"With observable = ZZ and XX the PUB carries the observable {pub[1]}."
    )
