from qiskit.circuit.random import random_circuit
from qiskit.transpiler import CouplingMap, generate_preset_pass_manager

grid = CouplingMap.from_grid(3, 3)
random_qc = random_circuit(9, 6, max_operands=2, seed=3)
method = "basic"  # TODO: try another routing method
pm_routing = generate_preset_pass_manager(
    2, coupling_map=grid, basis_gates=["cx", "rz", "sx", "x"],
    routing_method=method, seed_transpiler=0)
cx_routing = pm_routing.run(random_qc).count_ops().get("cx", 0)
print(method, "→", cx_routing, "CNOT")
