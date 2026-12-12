# Compara dos estimadores

Escribe `comparar_backends(t_steps)`: construye una cadena de cuatro qubits para
`t_steps`, ejecútala con `StatevectorEstimator` y con `AerEstimator` sobre
`FakeBelemV2`, y devuelve
`(numero_de_instantes, magnetizacion_inicial, diferencia_maxima)`.
