# Pistas

1. Idealmente un GHZ solo da todo ceros o todo unos; lo demás es ruido.
2. `conteos` es un diccionario `{cadena de bits: veces}`; `get` con 0 por
   defecto evita errores si una cadena no aparece.
3. Suma `conteos.get("00000", 0)` y `conteos.get("11111", 0)`.
