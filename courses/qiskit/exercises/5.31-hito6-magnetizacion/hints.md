# Pistas

1. Cada cadena contribuye según sus bits y cuántas veces apareció: `0` aporta
   `+1` y `1` aporta `-1`.
2. Recorre `cuentas.items()` y, dentro, cada qubit; normaliza al final por `n` y
   por los disparos.
3. La forma es `suma += veces * (1 - 2 * int(bits[___]))` y
   `return suma / (___ * disparos)`.
