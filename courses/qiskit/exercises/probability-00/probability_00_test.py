from math import pi

from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector

from probability_00 import prediction, psi


def test_bet_is_p_00():
    real = psi.probabilities_dict()["00"]
    assert prediction is not None and abs(prediction - real) < 0.01, (
        "Your bet is far from P(00). Think about what H does to q₀ and what the controlled RX does on each branch."
    )


def test_same_state():
    lesson = QuantumCircuit(2)
    lesson.h(0)
    lesson.crx(pi / 2, 0, 1)
    probs = {str(k): round(float(v), 2) for k, v in psi.probabilities_dict().items()}
    assert psi.equiv(Statevector(lesson)), (
        f"`psi` now gives the probabilities {probs}; the state from the lesson changed."
    )
