# Hints

1. The `cz` is the controlled phase of a half turn, $\pi$. You need one that
   accepts any angle.
2. In OpenQASM 2, the controlled phase is called `cu1` and takes the angle in
   parentheses.
3. Since the program is text, the angle goes in with an f-string:
   `cu1({angle!r}) q[0], q[1];`.
