from qiskit import qasm2
from qiskit.quantum_info import Statevector

from ghz_program import ghz_program


def read(text):
    try:
        return qasm2.loads(text)
    except Exception:
        return None


def probabilities(text):
    qc = read(text)
    if qc is None:
        return "a program Qiskit cannot read"
    sv = Statevector(qc)
    return {str(k): round(float(v), 6) for k, v in sv.probabilities_dict().items()}


def ghz_of(n):
    return {"0" * n: 0.5, "1" * n: 0.5}


def test_with_n_3_only_000_and_111_remain():
    n = 3
    got = probabilities(ghz_program(n))
    assert got == ghz_of(n), f"With n = {n}, `ghz_program` prepares {got}."


def test_other_sizes():
    for n in (2, 5):
        got = probabilities(ghz_program(n))
        assert got == ghz_of(n), f"With n = {n}, `ghz_program` prepares {got}."


def test_custom_gate_is_one_instruction():
    n = 4
    qc = read(ghz_program(n))
    ops = {} if qc is None else dict(qc.count_ops())
    got = (
        "with the `ghz` gate as an instruction"
        if ops.get("ghz") == 1
        else f"with the instructions {sorted(ops)}"
    )
    assert got == "with the `ghz` gate as an instruction", f"With n = {n}, `ghz_program` ends up {got}."


def test_ghz_phase():
    n = 4
    qc = read(ghz_program(n))
    ghz = Statevector.from_label("0" * n) / 2**0.5 + Statevector.from_label("1" * n) / 2**0.5
    got = "with the GHZ phase" if qc is not None and Statevector(qc).equiv(ghz) else "with another phase"
    assert got == "with the GHZ phase", f"With n = {n}, `ghz_program` prepares the state {got}."
