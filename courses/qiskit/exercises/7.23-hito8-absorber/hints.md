# Pistas

1. El observable absorbe capas desde el final del circuito hacia atrás.
2. Pasa a `backpropagate` el observable `M` y las últimas `k` capas; devuelve
   tres cosas.
3. La forma es `observable, resto, _ = backpropagate(M, capas[___:])`.
