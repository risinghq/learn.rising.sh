# Hints

1. `format(int(h, 16), "b")` writes the number without leading zeros.
2. The binary format accepts a minimum width padded with zeros: `"0"`, the width
   and `"b"`.
3. Use `f"0{n_bits}b"` as the format.
