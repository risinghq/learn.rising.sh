# Hito 7: la cadena de Trotter

Completa `cadena(n, J, h, dt, pasos)` y
`transpilar(n, J, h, dt, pasos, fraccional)`. Cada paso aplica `rzz(2·J·dt)` en
los enlaces impares, después en los pares, y `rx(2·h·dt)` en cada espín.
`transpilar` usa un `GenericBackendV2` que, con `fraccional`, también acepta
`rx` y `rzz`. Con puertas fraccionarias el circuito no lleva ninguna `cz` y dura
menos.
