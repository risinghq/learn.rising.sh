class Function:
    backends = frozenset(("fake_fez", "fake_brisbane"))


def backend_reachable(name):
    function = Function()
    return "ibm_nonexistent" in function.backends
