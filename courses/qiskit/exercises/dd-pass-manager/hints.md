# Hints

1. The DD padding needs to know how long each wait lasts, and an earlier
   analysis produces that data.
2. Both passes live in `qiskit.transpiler.passes.scheduling`. They run in the
   order you put them in the list.
3. The analysis takes `target=`. The padding takes `target=` and `dd_sequence=`,
   a list with two `X` gates.
