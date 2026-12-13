from cmath import exp
from math import pi

from qiskit import qasm2
from qiskit.quantum_info import Statevector

from phase_program import phase_program


def amplitudes(text):
    try:
        qc = qasm2.loads(text)
    except Exception:
        return None
    return [complex(round(a.real, 6), round(a.imag, 6)) for a in Statevector(qc).data]


def show(values):
    if values is None:
        return "a program Qiskit cannot read"
    return [f"{v.real:g}{v.imag:+g}i" for v in values]


def test_with_angle_pi_over_2_the_amplitude_of_11_is_i_over_2():
    angle = pi / 2
    got = amplitudes(phase_program(angle))
    assert got is not None and got[3] == 0.5j, (
        f"With angle = {angle:.4f}, `phase_program` gives the amplitudes {show(got)}."
    )


def test_other_angle():
    angle = pi / 3
    got = amplitudes(phase_program(angle))
    expected = 0.5 * exp(1j * angle)
    assert got is not None and abs(got[3] - expected) < 1e-5, (
        f"With angle = {angle:.4f}, `phase_program` gives the amplitudes {show(got)}."
    )


def test_only_eleven_changes():
    angle = pi / 2
    got = amplitudes(phase_program(angle))
    assert got is not None and got[:3] == [0.5, 0.5, 0.5], (
        f"With angle = {angle:.4f}, `phase_program` gives the amplitudes {show(got)}."
    )


def test_no_phase():
    angle = 0.0
    got = amplitudes(phase_program(angle))
    assert got is not None and got == [0.5, 0.5, 0.5, 0.5], (
        f"With angle = {angle}, `phase_program` gives the amplitudes {show(got)}."
    )
