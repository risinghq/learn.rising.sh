from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

from milestone5_usage import estimate_usage


def trotter(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    return qc


def reference_usage(n, J, h, dt, steps, shots):
    """2 s fixed plus, per circuit, (scheduled duration + reset + rep_delay) × shots."""
    manila = FakeManilaV2()
    pm = generate_preset_pass_manager(backend=manila, optimization_level=1, seed_transpiler=1)
    schedule = generate_preset_pass_manager(target=manila.target, optimization_level=0, scheduling_method="alap")
    wait = manila.target["reset"][(0,)].duration + manila.default_rep_delay
    total = 2.0
    for k in range(1, steps + 1):
        isa = pm.run(trotter(n, J, h, dt, k))
        total += (schedule.run(isa).estimate_duration(manila.target, unit="s") + wait) * shots
    return total


def close(got, want):
    return isinstance(got, (int, float)) and abs(got - want) < 0.01 * want


def test_four_spins_six_circuits_4096_shots_take_about_8_4_s_of_qpu():
    got = estimate_usage(4, 1.0, 1.0, 0.25, 6, 4096)
    want = reference_usage(4, 1.0, 1.0, 0.25, 6, 4096)
    assert close(got, want), (
        f"`estimate_usage` returns {got!r} s and the estimate is {want:.2f} s. "
        "Each shot lasts the circuit plus the wait for the reset and rep_delay."
    )


def test_three_spins():
    got = estimate_usage(3, 0.5, 0.8, 0.2, 3, 1000)
    assert close(got, reference_usage(3, 0.5, 0.8, 0.2, 3, 1000)), (
        f"With n = 3, J = 0.5, h = 0.8, dt = 0.2, steps = 3 and shots = 1000, "
        f"`estimate_usage` returns {round(got, 3)!r} s."
    )
