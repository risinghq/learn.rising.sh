# ISA circuit for Belem

Write `to_isa(qc)`. It returns `qc` converted to an ISA circuit for
`FakeBelemV2`, using the level 1 preset pass manager. The result may use only
the chip's gates, and its CNOTs may join only neighboring qubits.
