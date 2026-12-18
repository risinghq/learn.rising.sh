# The arrow of one qubit

Complete `bloch_vector(state, qubit)`. It takes a `Statevector` of any number of
qubits and the index of one of them, and returns the list $[x, y, z]$ that
`plot_bloch_multivector` draws for that qubit: the expectation values of X, Y
and Z of the qubit on its own. For one qubit of an entangled state the arrow is
shorter than 1.
