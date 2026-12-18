# Hints

1. Reverse the letters first so that index `q` is qubit `q`. Set `x[q]` for `X`
   and `Y`, and `z[q]` for `Z` and `Y`. Reverse again when you write the label.
2. `h` on `a`: flip the sign when `x[a]` and `z[a]` are both set, then swap
   them. `s` on `a`: flip the sign on the same condition, then `z[a] ^= x[a]`.
3. `cx` from `a` to `b`: flip the sign when `x[a]` and `z[b]` are set and
   `x[b] == z[a]`. Then `x[b] ^= x[a]` and `z[a] ^= z[b]`.
