from qiskit_ibm_runtime import fake_provider

from cite_qpu import cite_qpu


def sentence(backend):
    family = backend.processor_type["family"]
    return f"In this paper we used `{backend.name}` (v{backend.backend_version}), an IBM Quantum {family} processor."


def check(name):
    backend = getattr(fake_provider, name)()
    got = cite_qpu(backend)
    assert got == sentence(backend), f"With the backend {name}, `cite_qpu` returns {got!r}."


def test_sherbrooke_is_eagle():
    check("FakeSherbrooke")


def test_torino_is_heron():
    check("FakeTorino")


def test_another_eagle():
    check("FakeBrisbane")
