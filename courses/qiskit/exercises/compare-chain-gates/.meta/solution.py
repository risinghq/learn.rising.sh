from qiskit import QuantumCircuit
from qiskit.providers.fake_provider import GenericBackendV2
from qiskit.transpiler import generate_preset_pass_manager


def gate_counts(n, steps):
    circuit = QuantumCircuit(n)
    for _ in range(steps):
        for qubit in range(n):
            circuit.rx(0.1, qubit)
        for qubit in range(1, n - 1, 2):
            circuit.rzz(0.1, qubit, qubit + 1)
        for qubit in range(0, n - 1, 2):
            circuit.rzz(0.1, qubit, qubit + 1)
        circuit.barrier()
    result = []
    for basis in (
        ["cz", "rz", "sx", "x"],
        ["cz", "rz", "sx", "x", "rx", "rzz"],
    ):
        backend = GenericBackendV2(n, basis_gates=basis, seed=1)
        isa = generate_preset_pass_manager(
            3, backend=backend, scheduling_method="alap"
        ).run(circuit)
        ops = isa.count_ops()
        result.extend((ops.get("cz", 0), ops.get("rzz", 0)))
    return tuple(result)
