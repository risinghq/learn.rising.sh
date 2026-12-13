import functools

from qiskit import QuantumCircuit
from qiskit.quantum_info import Operator
from qiskit_ibm_runtime.fake_provider import FakeFez

from circuits import operator, unsupported

from cz_per_level import transpile_at_level


class FakeFezWithoutCalibration(FakeFez):
    props_filename = None


TARGET = FakeFezWithoutCalibration().target


def toffoli():
    qc = QuantumCircuit(3)
    qc.h(0)
    qc.ccx(0, 1, 2)
    return qc


def fredkin():
    qc = QuantumCircuit(3)
    qc.h(1)
    qc.cswap(0, 1, 2)
    return qc


def ghz4():
    qc = QuantumCircuit(4)
    qc.h(0)
    qc.cx(0, [1, 2, 3])
    return qc


def cz(isa):
    return isa.count_ops().get("cz", 0)


@functools.cache
def transpiled(make, level):
    return transpile_at_level(make(), level)


def test_result_uses_only_fez_instructions():
    bad = unsupported(transpiled(toffoli, 1), TARGET)
    assert not bad, f"With level = 1 these instructions are left that FakeFez cannot run: {bad}."


def test_circuit_still_does_the_same():
    isa = transpiled(toffoli, 2)
    assert operator(isa).equiv(Operator(toffoli())), "With level = 2 the transpiled circuit no longer implements the same operator."


def test_every_level_and_circuit_is_isa():
    for make in (fredkin, ghz4):
        for level in range(4):
            bad = unsupported(transpiled(make, level), TARGET)
            assert not bad, f"With `{make.__name__}()` and level = {level} these instructions are left that FakeFez cannot run: {bad}."


def test_every_level_keeps_the_operator():
    for make in (fredkin, ghz4):
        for level in range(4):
            isa = transpiled(make, level)
            assert operator(isa).equiv(Operator(make())), (
                f"With `{make.__name__}()` and level = {level} the operator changed; the circuit has {dict(isa.count_ops())}."
            )


def test_the_level_is_used():
    for make in (toffoli, fredkin):
        low, high = cz(transpiled(make, 0)), cz(transpiled(make, 3))
        assert high < low, f"With circuit = {make.__name__}, level 3 leaves {high} cz and level 0 leaves {low}: the level has no effect."
