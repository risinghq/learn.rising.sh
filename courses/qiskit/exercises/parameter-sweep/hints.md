# Hints

1. The observables and the parameters combine by broadcasting. The result has
   the broadcast shape of the two shapes.
2. `mapped` has shape (3, 1) and `parameters` has shape (100, 2). Each set of
   parameters takes the last axis and the observables take the first.
3. One PUB holds the circuit, the observables and the parameter values, in that
   order. Its `evs` should have shape (3, 100).
