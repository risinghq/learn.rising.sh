PLAN_BACKENDS = ["ibm_fez", "ibm_torino"]


def allowed_backends(backends):
    if backends == ["ANY"]:
        return list(PLAN_BACKENDS)
    return [b for b in backends if b in PLAN_BACKENDS]
