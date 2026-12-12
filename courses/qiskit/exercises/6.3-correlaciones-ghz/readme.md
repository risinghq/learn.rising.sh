# Correlaciones de un GHZ

Completa `correlaciones(n)`: prepara un GHZ de `n` qubits (H en el qubit 0 y una
cadena de CNOT) y devuelve un diccionario `{etiqueta: valor}` con $\langle
Z_0Z_i\rangle$ para $i=1,\dots,n-1$. Cada etiqueta tiene `n` letras: una Z en
los qubits 0 e `i` y una I en los demás; el qubit 0 es la letra de más a la
derecha.
