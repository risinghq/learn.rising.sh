from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez

from milestone3_budget import max_steps


def chain(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    return qc


# The level-3 depth differs by one across machines: messages omit it and budgets sit off a step's depth.
def depth(n, J, h, dt, steps):
    pm = generate_preset_pass_manager(3, backend=FakeFez(), seed_transpiler=1)
    return pm.run(chain(n, J, h, dt, steps)).depth()


def fits_exactly(n, J, h, dt, budget, steps):
    if not isinstance(steps, int) or not 1 <= steps <= 10:
        return False
    return depth(n, J, h, dt, steps) <= budget and (
        steps == 10 or depth(n, J, h, dt, steps + 1) > budget
    )


def test_six_spins_with_budget_100():
    got = max_steps(6, 1.0, 0.5, 0.1, 100)
    assert isinstance(got, int) and 1 <= got <= 10, f"`max_steps` returns {got!r}. It must be an integer from 1 to 10."
    assert depth(6, 1.0, 0.5, 0.1, got) <= 100, (
        f"With {got} steps, the circuit transpiled for FakeFez goes over the budget of 100. "
        "Measure the depth after transpiling."
    )
    assert fits_exactly(6, 1.0, 0.5, 0.1, 100, got), f"With {got + 1} steps the depth still fits in 100."


def test_four_spins():
    got = max_steps(4, 0.8, 1.2, 0.2, 68)
    assert fits_exactly(4, 0.8, 1.2, 0.2, 68, got), (
        f"With n = 4, J = 0.8, h = 1.2, dt = 0.2 and budget = 68, `max_steps` returns {got!r}."
    )
