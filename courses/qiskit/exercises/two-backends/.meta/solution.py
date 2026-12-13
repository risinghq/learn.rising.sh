import numpy as np
from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorEstimator
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer.primitives import EstimatorV2 as AerEstimator
from qiskit_ibm_runtime.fake_provider import FakeBelemV2


def compare_backends(t_steps):
    circuits = []
    for k in range(t_steps + 1):
        qc = QuantumCircuit(4)
        for _ in range(k):
            for qubit in range(0, 3, 2):
                qc.rzz(0.4, qubit, qubit + 1)
            for qubit in range(1, 3, 2):
                qc.rzz(0.4, qubit, qubit + 1)
            for qubit in range(4):
                qc.rx(0.2, qubit)
        circuits.append(qc)
    observable = SparsePauliOp.from_sparse_list([("Z", [i], 0.25) for i in range(4)], num_qubits=4)
    exact = StatevectorEstimator().run([(circuit, observable) for circuit in circuits]).result()
    fake = FakeBelemV2()
    pm = generate_preset_pass_manager(1, backend=fake, seed_transpiler=1)
    pubs = []
    for circuit in circuits:
        isa = pm.run(circuit)
        pubs.append((isa, observable.apply_layout(isa.layout)))
    noisy = (
        AerEstimator.from_backend(fake, options={"backend_options": {"seed_simulator": 3}})
        .run(pubs, precision=0.02)
        .result()
    )
    values = [float(item.data.evs) for item in exact]
    noisy_values = [float(item.data.evs) for item in noisy]
    return len(values), values[0], float(np.max(np.abs(np.array(values) - noisy_values)))
