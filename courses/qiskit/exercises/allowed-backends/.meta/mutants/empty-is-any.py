PLAN_BACKENDS = ["ibm_fez", "ibm_torino"]


def allowed_backends(backends):
    if backends == ["ANY"] or not backends:
        return list(PLAN_BACKENDS)
    return list(backends)
