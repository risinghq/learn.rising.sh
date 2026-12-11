# Pistas

1. La columna con ruido viene de las cuentas, no del estado ideal; cada bit `0`
   suma `+1` y cada `1` resta `1`.
2. En `resultados`, cambia `ruidosa` usando `cuentas`; en `informe`, añade la
   frase a `citas` solo si hay `qpu`.
3. La forma es
   `sum(v * sum(1 - 2 * int(b) for b in s) for s, v in cuentas.items()) / (___ * ___)`.
