from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_addon_obp import backpropagate
from qiskit_addon_utils.slicing import combine_slices, slice_by_gate_types
from qiskit_ibm_runtime.fake_provider import FakeFez


def trotter(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for a in range(0, n - 1, 2):
            qc.rzz(2 * J * dt, a, a + 1)
        for a in range(1, n - 1, 2):
            qc.rzz(2 * J * dt, a, a + 1)
        for a in range(n):
            qc.rx(2 * h * dt, a)
    return qc


def join(n, layers):
    return combine_slices(layers, include_barriers=False) if layers else QuantumCircuit(n)


def trim(n, J, h, dt, steps, k):
    M = SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n)
    layers = slice_by_gate_types(trotter(n, J, h, dt, steps))
    observable, rest = M, []  # TODO: backpropagate takes the last k layers into the observable
    return join(n, layers[: len(layers) - k] + list(rest)), observable


def absorb(n, J, h, dt, steps):
    pm = generate_preset_pass_manager(optimization_level=1, backend=FakeFez(), seed_transpiler=1)
    full = pm.run(trotter(n, J, h, dt, steps)).depth()
    for k in range(1, 3 * steps + 1):
        short, observable = trim(n, J, h, dt, steps, k)
        if len(observable) <= 100 and pm.run(short).depth() <= 0.75 * full:
            return k, short, observable
    return 0, *trim(n, J, h, dt, steps, 0)
