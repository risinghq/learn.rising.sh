import random

import numpy as np
from qiskit.circuit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer.noise import NoiseModel, depolarizing_error
from qiskit_ibm_runtime.debug_tools import Neat
from qiskit_ibm_runtime.fake_provider import FakeManilaV2


def mirror_circuit(n_qubits, layers):
    """Random RZ rotations and CX, followed by their inverse: every ideal ⟨Z⟩ is 1."""
    rng = random.Random(10)
    angles = [[rng.random() for _ in range(n_qubits)] for _ in range(layers)]
    qc = QuantumCircuit(n_qubits)
    qubits = list(range(n_qubits))

    def pairs(layer):
        return qubits[::2] if layer % 2 == 0 else qubits[1 : n_qubits - 1 : 2]

    for layer in range(layers):
        for q in qubits:
            qc.rz(angles[layer][q], q)
        for q in pairs(layer):
            qc.cx(q, q + 1)
    for layer in reversed(range(layers)):
        for q in pairs(layer):
            qc.cx(q, q + 1)
        for q in qubits:
            qc.rz(-angles[layer][q], q)
    return qc


def mean_difference(ideal, noisy):
    """Mean absolute difference between two NeatResult, as a percentage, per PUB."""
    return [float(np.mean(abs(i - r).vals) * 100) for i, r in zip(ideal, noisy)]


fake = FakeManilaV2()
pm = generate_preset_pass_manager(backend=fake, optimization_level=0)


def pubs_with_layers(layer_counts):
    """One PUB per number of layers, with the four ⟨Z_i⟩ already mapped to the layout."""
    pubs = []
    for n in layer_counts:
        isa = pm.run(mirror_circuit(4, n))
        observables = [
            SparsePauliOp("I" * (3 - i) + "Z" + "I" * i).apply_layout(isa.layout) for i in range(4)
        ]
        pubs.append((isa, observables))
    return pubs


analyzer = Neat(fake)
cliff_pubs = analyzer.to_clifford(pubs_with_layers([1, 2, 3]))
ideal = analyzer.ideal_sim(cliff_pubs, seed_simulator=1)
noisy = analyzer.noisy_sim(cliff_pubs, seed_simulator=1)
backend_diff = mean_difference(ideal, noisy)

p_cx = 0.002  # TODO: try 0.02
own_model = NoiseModel()
own_model.add_all_qubit_quantum_error(depolarizing_error(p_cx, 2), ["cx"])
own_noisy = Neat(fake, noise_model=own_model).noisy_sim(cliff_pubs, seed_simulator=1)
own_diff = mean_difference(ideal, own_noisy)
print("backend:", [round(d, 2) for d in backend_diff])
print("your model:", [round(d, 2) for d in own_diff])
