# Cite a QPU

`cite_qpu(backend)` returns
`In this paper we used `<name>` (v<version>), an IBM Quantum <family> processor.`,
but it always writes `Heron` as the family, even when the processor is another
one. Fix it so it uses the backend's family.
