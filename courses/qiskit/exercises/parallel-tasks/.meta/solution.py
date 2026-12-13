from concurrent.futures import ThreadPoolExecutor

from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez

_EXECUTOR = ThreadPoolExecutor(max_workers=4)


def distribute_task(target):
    def decorator(function):
        return lambda *args: _EXECUTOR.submit(function, *args)

    return decorator


def get(refs):
    return [ref.result() for ref in refs]


def depths(circuits):
    backend = FakeFez()

    @distribute_task(target={"cpu": 1})
    def transpile_one(circuit):
        pm = generate_preset_pass_manager(optimization_level=1, backend=backend, seed_transpiler=1)
        return pm.run(circuit).depth()

    refs = [transpile_one(circuit) for circuit in circuits]
    return get(refs)
