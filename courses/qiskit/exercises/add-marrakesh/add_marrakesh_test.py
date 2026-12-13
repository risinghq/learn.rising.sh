import copy

from add_marrakesh import with_marrakesh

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


def test_marrakesh_uses_the_ibm_service_in_batch_mode():
    new = with_marrakesh(copy.deepcopy(CONFIG))
    by_name = {resource["name"]: resource for resource in new["resources"]}
    marrakesh = by_name.get("ibm_marrakesh")
    assert marrakesh is not None and marrakesh["type"] == "qiskit-runtime-service", (
        f"`with_marrakesh` leaves the resources {sorted(by_name)}."
    )
    mode = marrakesh["environment"].get("QRMI_IBM_QRS_SESSION_MODE")
    assert mode == "batch", f"The `environment` of `ibm_marrakesh` is {marrakesh['environment']}."


def test_keeps_the_other_resources():
    new = with_marrakesh(copy.deepcopy(CONFIG))
    names = [resource["name"] for resource in new["resources"]]
    assert names == ["my_local_qpu", "ibm_fez", "ibm_marrakesh"], (
        f"With two resources defined, `with_marrakesh` leaves {names}."
    )


def test_keeps_the_environment_of_the_others():
    new = with_marrakesh(copy.deepcopy(CONFIG))
    old = new["resources"][:2]
    assert old == CONFIG["resources"], (
        f"With two resources defined, `with_marrakesh` leaves the first two as {old}."
    )


def test_does_not_change_the_original():
    original = copy.deepcopy(CONFIG)
    with_marrakesh(original)
    assert original == CONFIG, f"`with_marrakesh` changed its argument to {original}."
