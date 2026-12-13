# Hints

1. The scheduler needs the target, level 0 and `scheduling_method='alap'`.
2. Each run lasts the scheduled circuit, plus the reset that the target lists
   for qubit 0, plus the backend's repetition delay.
3. Add the fixed overhead of 2 seconds to the time of all the shots, and round
   up to whole seconds.
