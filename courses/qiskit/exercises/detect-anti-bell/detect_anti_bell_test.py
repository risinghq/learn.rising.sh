from detect_anti_bell import is_anti_bell

RIGHT = """
from qiskit import QuantumCircuit

def anti_bell():
    qc = QuantumCircuit(2)
    qc.h(0)
    qc.cx(0, 1)
    qc.x(0)
    return qc
"""
VARIANTS = {
    "right": RIGHT,
    "no X": RIGHT.replace("    qc.x(0)\n", ""),
    "with sign": RIGHT.replace("    qc.x(0)\n", "    qc.x(0)\n    qc.z(0)\n"),
}


def verdict(variant):
    return "accepts" if is_anti_bell(VARIANTS[variant]) else "rejects"


def test_accepts_the_right_answer():
    variant = "right"
    got = verdict(variant)
    assert got == "accepts", f"With the variant {variant!r}, your `is_anti_bell` {got} the code."


def test_rejects_the_missing_x():
    variant = "no X"
    got = verdict(variant)
    assert got == "rejects", f"With the variant {variant!r}, your `is_anti_bell` {got} the code."


def test_rejects_the_minus_sign():
    variant = "with sign"
    got = verdict(variant)
    assert got == "rejects", f"With the variant {variant!r}, your `is_anti_bell` {got} the code."
