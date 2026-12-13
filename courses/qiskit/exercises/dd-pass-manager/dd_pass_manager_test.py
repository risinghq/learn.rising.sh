from qiskit import QuantumCircuit
from qiskit.providers.fake_provider import GenericBackendV2
from qiskit.quantum_info import Operator
from qiskit.transpiler import generate_preset_pass_manager

from dd_pass_manager import dd_pm

BACKEND = GenericBackendV2(5, seed=1)


def scheduled(n, seed):
    qc = QuantumCircuit(n)
    qc.h(0)
    qc.cx(0, range(1, n))
    return generate_preset_pass_manager(1, backend=BACKEND, scheduling_method="asap", seed_transpiler=seed).run(qc)


def x_count(circuit):
    return circuit.count_ops().get("x", 0)


def test_pass_manager_adds_x_gates_in_the_waits():
    before = scheduled(5, 1234)
    after = dd_pm.run(before)
    assert x_count(after) > x_count(before), f"There were {x_count(before)} x and now there are {x_count(after)}."


def test_operator_does_not_change():
    before = scheduled(5, 1234)
    after = dd_pm.run(before)
    assert Operator(after).equiv(Operator(before)), "The circuit with DD has a different operator."


def test_only_pairs_of_x_are_added():
    before = scheduled(5, 1234)
    after = dd_pm.run(before)
    added = x_count(after) - x_count(before)
    assert added > 0 and added % 2 == 0 and after.count_ops().get("y", 0) == 0, (
        f"With `dd_pm`, it added {added} x and {after.count_ops().get('y', 0)} y."
    )


def test_other_circuits():
    for n, seed in ((4, 7), (3, 11)):
        before = scheduled(n, seed)
        after = dd_pm.run(before)
        assert x_count(after) > x_count(before) and Operator(after).equiv(Operator(before)), (
            f"With n = {n} and seed = {seed} there are {x_count(after)} x and the operator "
            f"{'is kept' if Operator(after).equiv(Operator(before)) else 'changes'}."
        )
