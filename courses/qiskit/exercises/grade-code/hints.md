# Hints

1. Code that does not run to the end is a wrong answer, even if it defines
   `value`.
2. Run it with `exec(code, namespace)` and read `value` from that dictionary.
3. Put the run and the call in the same `try`, and return `False` in the
   `except`.
