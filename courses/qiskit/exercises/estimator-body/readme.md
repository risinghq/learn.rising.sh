# Body of an Estimator job

Write `estimator_body(isa, observable, options)`: it returns the job dictionary
with `program_id` (`"estimator"`), `backend` (`"ibm_fez"`) and `params` with the
`pubs` list of one PUB `[qasm, observable, None]` and the `options`. Two traps:
the observable goes through `apply_layout(isa.layout)`, because the transpiled
circuit has the five qubits of the processor, and in JSON it is a dictionary
`{Pauli string: coefficient}` with `float` coefficients, not complex ones.
