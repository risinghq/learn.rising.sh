from qiskit import QuantumCircuit

circuit = QuantumCircuit(3, 3)
circuit.x(1)
circuit.h(range(3))
circuit.cx(0, 1)
circuit.barrier()
circuit.measure(range(3), range(3))

drawing = circuit.draw("text", reverse_bits=True, plot_barriers=False)
print(drawing)
