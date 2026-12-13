# Hints

1. The text is lines. Join a list of lines with newlines.
2. The list starts with the acknowledgment, continues with one citation per
   backend and ends with the reference.
3. `lines = [ACKNOWLEDGMENT]`, then `+=` a comprehension with `cite_qpu`, and at
   the end `"\n".join(lines)`.
