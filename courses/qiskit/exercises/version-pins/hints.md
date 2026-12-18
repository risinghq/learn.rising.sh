# Hints

1. `splitlines` gives the lines; `strip` removes the spaces around one.
2. `"qiskit==2.6.3".split("==")` gives the name and the version.
3. `installed.get(name)` is `None` when the package is missing, and `None` is
   different from every version.
