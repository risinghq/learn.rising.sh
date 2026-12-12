# Barras de valores esperados

Completa dos funciones. `valores_esperados(circuito, etiquetas)` recibe un
circuito sin mediciones y una lista de etiquetas de Pauli, como `["ZZ", "XX"]`,
y devuelve un arreglo con el valor esperado de cada una, calculado con un
`StatevectorEstimator`. `graficar(circuito, etiquetas)` dibuja en `ejes` una
barra por etiqueta con esos valores. Ojo: pide todos los observables en una sola
llamada a `run`, y el arreglo de observables que le pasas tiene forma $(k, 1)$.
