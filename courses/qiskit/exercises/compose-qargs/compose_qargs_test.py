import numpy as np
from qiskit.quantum_info import Operator, Pauli, Statevector

from compose_qargs import placed


def test_result_is_zxi():
    assert placed == Operator(Pauli("ZXI")), (
        "It is not `ZXI` yet. The first element of `qargs` is the target qubit of qubit 0 of `XZ`."
    )


def test_acts_on_states():
    start = Statevector.from_label("100")
    want = -1 * Statevector.from_label("110")
    got = start.evolve(placed)
    amplitudes = {
        format(i, "03b"): complex(np.round(a, 3)) for i, a in enumerate(got.data) if abs(a) > 1e-9
    }
    assert got == want, f"Applied to |q₂q₁q₀⟩ = |100⟩, `placed` gives {amplitudes}."
