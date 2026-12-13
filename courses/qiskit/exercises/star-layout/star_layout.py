from qiskit import QuantumCircuit
from qiskit.transpiler import CouplingMap, generate_preset_pass_manager

# Physical qubit 1 has three neighbors (0, 2 and 3); qubit 0 has only one.
chip = CouplingMap([[0, 1], [1, 2], [1, 3], [3, 4]])
chip.make_symmetric()

star = QuantumCircuit(4)
star.cx(0, 1)
star.cx(0, 2)
star.cx(0, 3)

# element i is the physical qubit where virtual qubit i goes
initial_layout = [0, 1, 2, 3]  # TODO: which physical qubit should hold virtual qubit 0?

pm = generate_preset_pass_manager(0, coupling_map=chip, initial_layout=initial_layout, seed_transpiler=1)
print("swaps:", pm.run(star).count_ops().get("swap", 0))
