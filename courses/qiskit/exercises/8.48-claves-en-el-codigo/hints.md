# Pistas

1. Hay que ampliar tres cosas del patrón: el nombre, las comillas y el valor
   mínimo.
2. Un grupo sin captura, como `(?:api_?key|token)`, admite varios nombres. Las
   comillas de apertura y cierre deben coincidir.
3. Captura la comilla de apertura con `(["'])` y exige la misma al cerrar con
   `\1`.
