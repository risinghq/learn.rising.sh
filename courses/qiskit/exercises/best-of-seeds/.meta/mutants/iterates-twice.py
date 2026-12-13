from qiskit.circuit.random import random_circuit
from qiskit.transpiler import CouplingMap, generate_preset_pass_manager

grid = CouplingMap.from_grid(3, 3)
basis_gates = ["cx", "rz", "sx", "x"]
random_qc = random_circuit(9, 6, max_operands=2, seed=7)


def transpile_with_seed(qc, seed):
    pm = generate_preset_pass_manager(1, coupling_map=grid, basis_gates=basis_gates, seed_transpiler=seed)
    return pm.run(qc)


def best_of(qc, seeds):
    counts = [transpile_with_seed(qc, s).count_ops().get("cx", 0) for s in seeds]
    best = None
    for seed in seeds:
        candidate = transpile_with_seed(qc, seed)
        if best is None or candidate.count_ops().get("cx", 0) < best.count_ops().get("cx", 0):
            best = candidate
    return best


chosen = best_of(random_qc, range(10))
print("cx of the chosen one:", None if chosen is None else chosen.count_ops().get("cx", 0))
