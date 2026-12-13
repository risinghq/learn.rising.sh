from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez

from milestone3_levels import depths


def chain(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    return qc


def reference(n, J, h, dt, steps):
    qc = chain(n, J, h, dt, steps)
    fez = FakeFez()
    return {
        str(level): generate_preset_pass_manager(level, backend=fez, seed_transpiler=1).run(qc).depth()
        for level in range(4)
    }


def test_six_spins_one_depth_per_level_and_level_3_is_below_0():
    got = depths(6, 1.0, 0.5, 0.1, 4)
    assert isinstance(got, dict) and sorted(got) == ["0", "1", "2", "3"], (
        f"`depths` returns the keys {sorted(got) if isinstance(got, dict) else got!r}. They must be '0', '1', '2' and '3'."
    )
    want = reference(6, 1.0, 0.5, 0.1, 4)
    assert got == want, f"With n = 6, J = 1.0, h = 0.5, dt = 0.1 and steps = 4, you return {got} and FakeFez gives {want}."
    assert got["3"] < got["0"], f"Level 3 leaves depth {got['3']} and level 0 leaves {got['0']}."


def test_four_spins():
    got = depths(4, 0.8, 1.2, 0.2, 3)
    assert got == reference(4, 0.8, 1.2, 0.2, 3), (
        f"With n = 4, J = 0.8, h = 1.2, dt = 0.2 and steps = 3, `depths` returns {got}."
    )
