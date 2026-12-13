PLAN_BACKENDS = ["ibm_fez", "ibm_torino"]


def allowed_backends(backends):
    if backends == ["ANY"]:
        return list(PLAN_BACKENDS)
    return list(backends)
