from qiskit import QuantumCircuit


def trotter_step(J, h, dt):
    step = QuantumCircuit(2)
    step.rzz(2 * J * dt, 0, 1)
    step.rx(2 * h * dt, 0)
    step.rx(2 * h * dt, 1)
    return step


print(trotter_step(1.0, 0.5, 0.1).draw())
