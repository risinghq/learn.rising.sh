from qiskit.circuit.library import RXXGate
from qiskit.quantum_info import Operator

from legacy_qasm import legacy


def test_imported_circuit_has_an_rxx_gate():
    assert legacy is not None, "It is not imported yet: `legacy` is None."
    assert dict(legacy.count_ops()) == {"rxx": 1}, (
        f"The circuit has {dict(legacy.count_ops())} and should have one `rxx`."
    )


def test_same_gate():
    assert legacy is not None, "`legacy` is None."
    params = [list(inst.operation.params) for inst in legacy.data]
    assert Operator(legacy) == Operator(RXXGate(0.5)), (
        f"`legacy` has the operations {dict(legacy.count_ops())} with parameters {params}; its operator is not the one of the program from the lesson."
    )
