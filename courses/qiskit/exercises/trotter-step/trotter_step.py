from qiskit import QuantumCircuit


def trotter_step(J, h, dt):
    step = QuantumCircuit(2)
    step.rzz(0.0, 0, 1)   # TODO: angle in terms of J and dt
    step.rx(0.0, 0)       # TODO: angle in terms of h and dt
    step.rx(0.0, 1)       # TODO
    return step


print(trotter_step(1.0, 0.5, 0.1).draw())
