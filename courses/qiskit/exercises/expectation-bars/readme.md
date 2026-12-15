# Bars of expectation values

Complete two functions. `expectation_values(circuit, labels)` takes a circuit
without measurements and a list of Pauli labels, like `["ZZ", "XX"]`. It returns
an array with the expectation value of each one, computed with a
`StatevectorEstimator`. `plot_bars(circuit, labels)` draws on `axes` one bar per
label with those values. Careful: ask for all the observables in a single call
to `run`, and the array of observables you pass has shape $( k , 1 )$.
