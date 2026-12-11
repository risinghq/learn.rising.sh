# Pistas

1. Prueba los valores de `k` en orden creciente y conserva el último que cabe.
2. En cada prueba retropropaga `capas[-k:]` sobre el mismo observable.
3. Detén el recorrido cuando el tamaño del observable rebase el límite.
