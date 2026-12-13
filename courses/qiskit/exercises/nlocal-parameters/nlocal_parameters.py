from qiskit.circuit.library import n_local

ansatz = n_local(3, "rx", "cz")

prediction = None  # TODO: your bet: how many parameters does ansatz have?
# check it with print(ansatz.num_parameters); ansatz.decompose().draw("mpl") draws it
