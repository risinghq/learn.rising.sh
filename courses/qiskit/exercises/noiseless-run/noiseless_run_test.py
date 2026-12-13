from noiseless_run import backend, local_counts, measured_bell


def operations(circuit):
    return [inst.operation.name for inst in circuit.data]


def test_backend_is_an_aer_simulator():
    got = type(backend).__name__
    assert got == "AerSimulator", f"`backend` is a {got}; change it to `AerSimulator()`."


def test_without_noise_only_00_and_11_appear():
    strings = sorted(local_counts)
    assert strings == ["00", "11"], f"The strings that appear are {strings}."


def test_same_bell_circuit():
    ops = operations(measured_bell)
    assert ops == ["h", "cx", "barrier", "measure", "measure"], (
        f"`measured_bell` now has the operations {ops}; the lesson's circuit changed."
    )


def test_default_shots():
    total = sum(local_counts.values())
    assert total == 4096, f"`local_counts` adds up to {total} shots."
