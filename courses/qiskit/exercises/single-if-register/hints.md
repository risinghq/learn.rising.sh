# Hints

1. The register `cr` holds the two bits you already measured.
2. The condition can compare the whole register with the value 3.
3. Replace the two nested blocks with `with qc.if_test((cr, 0b11)):`.
