P = "quantum-computing."
ENDPOINTS = [
    ("GET /v1/backends", P + "device.read"),
    ("POST /v1/jobs", P + "job.create"),
    ("GET /v1/jobs", P + "job.read"),
    ("GET /v1/jobs/{id}/results", P + "job.read"),
    ("POST /v1/jobs/{id}/cancel", P + "job.cancel"),
    ("DELETE /v1/jobs/{id}", P + "job.delete"),
    ("GET /v1/instances/usage", P + "instance-usage.read"),
]


def allowed_calls(role):
    by_permission = {permission: call for call, permission in ENDPOINTS}
    return [by_permission[permission] for permission in by_permission if permission in role]
