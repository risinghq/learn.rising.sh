# Hints

1. The observable absorbs layers from the end of the circuit backwards.
2. Pass `backpropagate` the observable `M` and the last `k` layers; it returns
   three things.
3. The form is `observable, rest, _ = backpropagate(M, layers[___:])`.
