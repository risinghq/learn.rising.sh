# Tiempo de validez de la curva

Escribe `tiempo_de_validez(tiempos, referencia, medida, tol)`: `tiempos`,
`referencia` y `medida` son listas de la misma longitud, y `tol` es la
tolerancia. Devuelve el primer tiempo en que la diferencia absoluta entre
`medida` y `referencia` es mayor que `tol`, o `None` si nunca ocurre. Ojo: la
comparación es estricta, y la medida puede quedar por encima o por debajo de la
referencia.
