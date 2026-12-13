from qiskit import QuantumCircuit


def ising_chain(n, steps, theta_x, theta_zz):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for qubit in range(n):
            qc.rx(theta_x, qubit)
        for qubit in range(1, n - 1, 2):
            qc.rzz(theta_zz, qubit, qubit + 1)
        for qubit in range(0, n - 1, 2):
            qc.rzz(theta_zz, qubit, qubit + 1)
        qc.barrier()
    return qc
