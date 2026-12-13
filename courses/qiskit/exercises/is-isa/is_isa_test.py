from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez

from is_isa import is_isa

BACKEND = FakeFez()
TARGET = BACKEND.target
EDGES = set(TARGET.build_coupling_map().get_edges())
A, B = sorted(EDGES)[0]
FAR = next(k for k in range(TARGET.num_qubits) if k != A and (A, k) not in EDGES and (k, A) not in EDGES)


def toffoli():
    qc = QuantumCircuit(3)
    qc.h(0)
    qc.ccx(0, 1, 2)
    return qc


def verdict(circuit):
    return "accepts" if bool(is_isa(circuit, TARGET)) else "rejects"


def test_accepts_a_circuit_transpiled_for_fez():
    isa = generate_preset_pass_manager(1, backend=BACKEND, seed_transpiler=1).run(toffoli())
    answer = verdict(isa)
    assert answer == "accepts", f"Your `is_isa` {answer} the circuit that came out of the transpiler."


def test_rejects_the_original_with_h_and_ccx():
    answer = verdict(toffoli())
    assert answer == "rejects", f"Your `is_isa` {answer} a circuit with `h` and `ccx`."


def test_neighbours_and_far_pairs():
    near, far = QuantumCircuit(TARGET.num_qubits), QuantumCircuit(TARGET.num_qubits)
    near.cz(A, B)
    far.cz(A, FAR)
    for name, circuit, want in (("neighbours", near, "accepts"), ("far", far, "rejects")):
        answer = verdict(circuit)
        assert answer == want, f"With a `cz` between qubits = {name}, your `is_isa` {answer} the circuit."


def test_gate_outside_the_target():
    circuit = QuantumCircuit(TARGET.num_qubits)
    circuit.h(A)
    answer = verdict(circuit)
    assert answer == "rejects", f"With a lone `h`, your `is_isa` {answer} the circuit."


def test_measurement_is_supported():
    circuit = QuantumCircuit(TARGET.num_qubits, 1)
    circuit.sx(A)
    circuit.measure(A, 0)
    answer = verdict(circuit)
    assert answer == "accepts", f"With an `sx` and a measurement, your `is_isa` {answer} the circuit."
