from qiskit import QuantumCircuit
from qiskit_ibm_runtime.fake_provider import FakeFez

from estimate_usage import estimate_usage


def usage(qubits, runs):
    qc = QuantumCircuit(qubits)
    qc.h(0)
    for qubit in range(qubits - 1):
        qc.cx(qubit, qubit + 1)
    qc.measure_all()
    return estimate_usage(FakeFez(), qc, runs)


def test_estimates_the_bell_like_the_mission():
    got = usage(2, 4096)
    assert got == 4, f"With qubits = 2 and runs = 4096, estimate_usage returns {got}."


def test_larger_circuit_costs_more():
    got = usage(5, 100_000)
    assert got > 4, f"With qubits = 5 and runs = 100000, estimate_usage returns {got}."
