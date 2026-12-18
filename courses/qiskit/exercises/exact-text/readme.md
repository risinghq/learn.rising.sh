# Text only when it is exact

Write `exact_text(qc)`. Export `qc` to OpenQASM 2 and read it back. Return the
text when the circuit you read equals `qc`, and `None` when it differs or when
one of the two steps fails.
