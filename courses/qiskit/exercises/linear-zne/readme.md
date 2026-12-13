# ZNE with a line

The code measures the four-qubit GHZ circuit at noise factors 1, 3 and 5. Store
in `linear_zne` the extrapolation to factor 0 of a line fitted to
`(factors, values)`. Before looking at the result, bet in `prediction` whether,
against the ideal value 1, the line `"reaches 1"`, `"overshoots"` or
`"falls short"`.
