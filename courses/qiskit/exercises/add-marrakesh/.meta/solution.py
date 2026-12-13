import copy


def with_marrakesh(config):
    new = copy.deepcopy(config)
    new["resources"].append(
        {
            "name": "ibm_marrakesh",
            "type": "qiskit-runtime-service",
            "environment": {"QRMI_IBM_QRS_SESSION_MODE": "batch"},
        }
    )
    return new
