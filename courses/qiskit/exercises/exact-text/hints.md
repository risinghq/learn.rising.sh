# Hints

1. `qasm2.dumps` writes the text and `qasm2.loads` reads it.
2. Both can fail: `qasm2.QASM2Error` covers the errors of the two.
3. Some circuits come back without any error and with something missing. Compare
   them with `==`.
