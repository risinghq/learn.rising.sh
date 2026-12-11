# Pistas

1. El CRN es un solo segmento de la ruta, así que hasta sus barras se codifican.
2. `urllib.parse` ya trae una función que codifica texto para una URL.
3. `urllib.parse.quote(texto, safe="")` codifica también las barras.
