import functools

from qiskit import QuantumCircuit
from qiskit.quantum_info import Operator
from qiskit_ibm_runtime.fake_provider import FakeFez

from circuits import operator, unsupported

from complete_pass_manager import pass_manager


class FakeFezWithoutCalibration(FakeFez):
    props_filename = None


TARGET = FakeFezWithoutCalibration().target


@functools.cache
def isa_of(level, make):
    return pass_manager(level).run(make())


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


def test_circuit_comes_out_isa_for_fez():
    bad = unsupported(isa_of(1, toffoli), TARGET)
    assert not bad, f"With level = 1 these instructions are left that FakeFez cannot run: {bad}."


def test_circuit_still_does_the_same():
    isa = isa_of(1, toffoli)
    assert operator(isa).equiv(Operator(toffoli())), "The transpiled circuit no longer implements the same operator."


def test_every_level_and_circuit_is_isa():
    for make in (fredkin, ghz4):
        for level in range(4):
            bad = unsupported(isa_of(level, make), TARGET)
            assert not bad, f"With `{make.__name__}()` and level = {level} these instructions are left that FakeFez cannot run: {bad}."


def test_every_level_keeps_the_operator():
    for make in (fredkin, ghz4):
        for level in range(4):
            isa = isa_of(level, make)
            assert operator(isa).equiv(Operator(make())), (
                f"With `{make.__name__}()` and level = {level} the operator changed; the circuit has {dict(isa.count_ops())}."
            )
