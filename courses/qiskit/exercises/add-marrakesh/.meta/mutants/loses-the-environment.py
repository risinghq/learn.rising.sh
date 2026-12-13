def with_marrakesh(config):
    resources = [
        {"name": resource["name"], "type": resource["type"], "environment": {}}
        for resource in config["resources"]
    ]
    resources.append(
        {
            "name": "ibm_marrakesh",
            "type": "qiskit-runtime-service",
            "environment": {"QRMI_IBM_QRS_SESSION_MODE": "batch"},
        }
    )
    return {"resources": resources}
