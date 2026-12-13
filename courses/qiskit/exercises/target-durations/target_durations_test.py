from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager

from target_durations import timed_target


def duration(duration_1q, duration_cz):
    target = timed_target(duration_1q, duration_cz)
    qc = QuantumCircuit(3)
    qc.h(0)
    qc.cx(0, 2)
    isa = generate_preset_pass_manager(1, target=target, seed_transpiler=1).run(qc)
    try:
        return f"{isa.estimate_duration(target):.3g} s"
    except Exception:
        return "cannot be estimated"


def errors():
    target = timed_target(5e-8, 3e-7)
    x, cz = target["x"][(0,)].error, target["cz"][(0, 1)].error
    return f"{x} and {cz}"


def test_circuit_lasts_6e_minus_7_s_with_5e_minus_8_and_3e_minus_7():
    got = duration(5e-8, 3e-7)
    assert got == "6e-07 s", f"With durations 5e-8 and 3e-7, `timed_target` estimates {got}."


def test_other_durations():
    got = duration(1e-7, 5e-7)
    assert got == "1.1e-06 s", f"With durations 1e-7 and 5e-7, `timed_target` estimates {got}."


def test_keeps_errors():
    got = errors()
    assert got == "0.0001 and 0.01", f"The errors of `timed_target` are {got}."
