from concurrent.futures import ThreadPoolExecutor

_EXECUTOR = ThreadPoolExecutor(max_workers=4)


def distribute_task(target):
    def decorator(function):
        return lambda *args: _EXECUTOR.submit(function, *args)

    return decorator


def get(refs):
    return [ref.result() for ref in refs]


def depths(circuits):
    @distribute_task(target={"cpu": 1})
    def transpile_one(circuit):
        # TODO: transpile the circuit for FakeFez at level 1 and return its depth.
        return None

    # TODO: call transpile_one once per circuit and collect the references.
    refs = []
    return get(refs)
