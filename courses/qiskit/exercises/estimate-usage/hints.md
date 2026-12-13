# Hints

1. Schedule the circuit first: a preset pass manager with the backend's target,
   level 0 and `scheduling_method='alap'`.
2. A scheduled circuit has a method that estimates its duration. Ask for the
   result in seconds.
3. Add the duration of the reset and the backend's repetition delay before
   multiplying.
