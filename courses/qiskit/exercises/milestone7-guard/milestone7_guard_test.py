import math

from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez

from milestone7_guard import guard


def chain(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for q in range(n - 1):
            qc.rzz(2 * J * dt, q, q + 1)
        for q in range(n):
            qc.rx(2 * h * dt, q)
    return qc


def usage(n, J, h, dt, steps, shots):
    """2 s plus (rep_delay + reset + duration) x shots per circuit, rounded up for each one."""
    fez = FakeFez()
    pm = generate_preset_pass_manager(backend=fez, optimization_level=1, seed_transpiler=1)
    timing = generate_preset_pass_manager(target=fez.target, optimization_level=0, scheduling_method="alap")
    wait = fez.target["reset"][(0,)].duration + fez.default_rep_delay
    total = 0
    for k in range(1, steps + 1):
        duration = timing.run(pm.run(chain(n, J, h, dt, k))).estimate_duration(fez.target, unit="s")
        total += math.ceil(2 + (duration + wait) * shots)
    return total


def read(*args):
    got = guard(*args)
    assert isinstance(got, (list, tuple)) and len(got) == 2, (
        f"`guard` must return (allowed, usage_s) and returns {got!r}."
    )
    return bool(got[0]), got[1]


def test_four_circuits_of_4096_shots_on_fake_fez_give_the_usage_and_the_permission():
    allowed, got = read(4, 1.0, 0.5, 0.1, 4, 4096, 540, True)
    assert got == usage(4, 1.0, 0.5, 0.1, 4, 4096), (
        f"Your estimated usage is {got!r} s for 4 circuits of 4096 shots. Each circuit adds 2 s plus "
        "(rep_delay + reset + its duration) x shots, rounded up separately."
    )
    assert allowed, f"With enabled = True and 540 s remaining, `guard` does not allow a usage of {got!r} s."
    disabled, _ = read(4, 1.0, 0.5, 0.1, 4, 4096, 540, False)
    assert not disabled, "With enabled = False, `guard` allows the submission."


def test_without_budget():
    allowed, got = read(3, 0.8, 1.2, 0.25, 3, 100000, 80, True)
    assert got == usage(3, 0.8, 1.2, 0.25, 3, 100000) and not allowed, (
        f"With n = 3, J = 0.8, h = 1.2, dt = 0.25, steps = 3, shots = 100000 and remaining_s = 80, "
        f"`guard` returns ({allowed!r}, {got!r})."
    )
