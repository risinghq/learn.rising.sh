# Hints

1. Look at the counts: qubit 1 always gives `0`, so it never learns what happens
   to qubit 0.
2. The CNOT copies the value of the control qubit into the target qubit. Which
   of the two is the superposition?
3. In `cx(control, target)` the first argument is the control. The control must
   be qubit 0.
