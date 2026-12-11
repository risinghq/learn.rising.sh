# Pistas

1. El presupuesto detiene la retropropagación cuando el observable ya no cabe;
   las capas restantes quedan en el circuito.
2. Pasa el presupuesto como argumento con nombre `operator_budget` de
   `backpropagate`.
3. La forma es
   `observable, resto, _ = backpropagate(M, capas, operator_budget=OperatorBudget(max_paulis=___))`.
