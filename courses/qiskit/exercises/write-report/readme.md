# Write the report

Complete `report(n, J, h, T, steps, shots, seed, qpu, year)`: it returns
Markdown with parameters, a table
`| t | exact | Trotter | Trotter with noise |`, versions and citations. The
column with noise is missing: ⟨M⟩ from the counts simulated with the noise of
`FakeManilaV2`. `qpu` is `None` or a dictionary such as
`{"name": "ibm_fez", "version": "1.2.8", "family": "Heron"}`. With a `qpu`, add
the sentence about the processor. For that one it is "In this paper we used
`ibm_fez` (v1.2.8), an IBM Quantum Heron processor." With `None`, leave it out.
