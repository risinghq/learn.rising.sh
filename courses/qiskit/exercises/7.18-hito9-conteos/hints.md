# Pistas

1. Cada bit cero suma uno y cada bit uno resta uno, ponderados por cuántas veces
   salió la cadena.
2. Suma los valores de `conteos` para saber los disparos totales y divide al
   final.
3. La forma es
   `sum(cuenta * sum(1 if bit == "0" else -1 for bit in ___) for cadena, cuenta in conteos.items()) / (___ * disparos)`.
