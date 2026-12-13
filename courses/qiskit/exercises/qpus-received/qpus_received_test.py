from qpus_received import received

CONFIG = {
    "resources": [
        {"name": "my_local_qpu", "type": "direct-access", "environment": {}},
        {
            "name": "ibm_fez",
            "type": "qiskit-runtime-service",
            "environment": {"QRMI_IBM_QRS_SESSION_MODE": "batch"},
        },
    ]
}
SCRIPT = "#!/bin/bash\n#SBATCH --time=100\n#SBATCH --qpu={qpu}\nsrun python my_program.py"


def received_for(qpu):
    return received(SCRIPT.format(qpu=qpu), CONFIG)


def test_ignores_the_qpu_the_admin_did_not_define():
    qpu = "my_local_qpu,ibm_fez,ibm_marrakesh"
    got = received_for(qpu)
    assert got == ["my_local_qpu", "ibm_fez"], f"With qpu = {qpu!r}, `received` returns {got}."


def test_requested_order():
    qpu = "ibm_fez,my_local_qpu"
    got = received_for(qpu)
    assert got == ["ibm_fez", "my_local_qpu"], f"With qpu = {qpu!r}, `received` returns {got}."


def test_nothing_defined():
    qpu = "ibm_kyiv,ibm_marrakesh"
    got = received_for(qpu)
    assert got == [], f"With qpu = {qpu!r}, `received` returns {got}."
