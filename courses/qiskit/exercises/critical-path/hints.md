# Hints

1. Remove the waits first. A `delay` can end latest without setting the
   duration.
2. Find the last record with `max` and a key that returns `start + duration`.
3. Walk backwards: from the record you have, look for one whose end equals its
   start. Two qubits with no gate in common do not block each other, so also
   check that the qubits overlap.
4. You collect the path from the end to the beginning. Reverse it before you
   return it.
