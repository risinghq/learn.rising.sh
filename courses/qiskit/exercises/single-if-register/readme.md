# Register with a single if

Fix `circuit(bits)`. It takes an integer from 0 to 3, prepares the two low bits,
measures them into `cr`, and applies `X` to qubit 2 only when `cr` equals
`0b11`. Use a single `if_test`.
