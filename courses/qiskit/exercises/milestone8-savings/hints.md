# Hints

1. The budget stops the backpropagation when the observable no longer fits; the
   remaining layers stay in the circuit.
2. Pass the budget as the keyword argument `operator_budget` of `backpropagate`.
3. The form is
   `observable, rest, _ = backpropagate(M, layers, operator_budget=OperatorBudget(max_paulis=___))`.
