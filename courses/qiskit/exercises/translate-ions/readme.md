# Translate to trapped ions

Complete `translate`, a pass manager that translates a circuit to the gates of a
trapped-ion computer: `rx`, `ry` and `rxx`. It already gathers the two-qubit
gates into blocks and consolidates each block into a unitary. The pass that
writes that unitary with `ion_gates` is missing.
