# Hito 5: el valor de referencia

Escribe `magnetizacion_referencia(n, J, h, dt, pasos)`: devuelve ⟨M⟩ ideal, sin
ruido, tras 0, 1, …, `pasos` pasos de Trotter desde `|0…0⟩`. Cada paso aplica
`rzz(2·J·dt)` en cada enlace y `rx(2·h·dt)` en cada espín.
