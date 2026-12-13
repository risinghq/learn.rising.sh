from qiskit_ibm_runtime.fake_provider import FakeFez


def arguments(circuits):
    backend_name = FakeFez()
    return {"circuits": circuits, "backend_name": backend_name, "optimization_level": 3}
