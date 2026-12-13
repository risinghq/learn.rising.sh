class Function:
    backends = frozenset(("fake_fez", "fake_brisbane"))


def backend_reachable(name):
    function = Function()
    return name in function.backends
