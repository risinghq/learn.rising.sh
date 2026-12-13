from qiskit import qasm2
from qiskit.quantum_info import Statevector

from bell_program import bell_program


def read(text):
    try:
        return qasm2.loads(text)
    except Exception:
        return None


def final_state(text):
    qc = read(text)
    if qc is None:
        return None
    return Statevector(qc.remove_final_measurements(inplace=False))


def test_program_leaves_only_00_and_11_with_probability_one_half():
    sv = final_state(bell_program())
    got = (
        "a program Qiskit cannot read"
        if sv is None
        else {str(k): round(float(v), 6) for k, v in sv.probabilities_dict().items()}
    )
    assert got == {"00": 0.5, "11": 0.5}, f"`bell_program` prepares {got}."


def test_custom_gate_is_one_instruction():
    qc = read(bell_program())
    ops = {} if qc is None else dict(qc.count_ops())
    got = (
        "with the `bell` gate as an instruction"
        if ops.get("bell") == 1
        else f"with the instructions {sorted(ops)}"
    )
    assert got == "with the `bell` gate as an instruction", f"`bell_program` ends up {got}."


def test_bell_phase():
    sv = final_state(bell_program())
    bell = Statevector([1, 0, 0, 1]) / 2**0.5
    got = "with the Bell phase" if sv is not None and sv.equiv(bell) else "with another phase"
    assert got == "with the Bell phase", f"`bell_program` prepares the state {got}."


def test_measures_both_qubits():
    qc = read(bell_program())
    measured = 0 if qc is None else dict(qc.count_ops()).get("measure", 0)
    assert measured == 2, f"`bell_program` measures {measured} qubits."
