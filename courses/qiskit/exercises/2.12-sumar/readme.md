# Suma de dos enteros

Escribe `sumar(x, y)`: `x` e `y` son enteros de 0 a 15. Devuelve un circuito con
el sumador `FullAdderGate(4)` que prepara `x` en el registro `a`, `y` en el
registro `b` y mide la suma completa en `res`, de 5 bits. Ojo: el sumador deja
los cuatro bits bajos de la suma en `b`, no en `a`, y el quinto, el acarreo, en
`cout`; sin él, `15 + 1` mediría 0. El sumador espera los qubits en el orden
`cin`, `a`, `b`, `cout`.
