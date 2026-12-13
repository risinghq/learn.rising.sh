from collections import Counter

P = "quantum-computing."
REQUIRES = {
    "POST /v1/jobs": P + "job.create",
    "POST /v1/jobs/{id}/cancel": P + "job.cancel",
    "GET /v1/backends": P + "device.read",
    "GET /v1/instances/usage": P + "instance-usage.read",
}


def exercised_permissions(events):
    return dict(Counter(REQUIRES[e] for e in events if e in REQUIRES))
