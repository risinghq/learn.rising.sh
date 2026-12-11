# Pistas

1. Un `.ipynb` es un diccionario con una lista de celdas en `cells`, y cada
   celda dice su `cell_type`.
2. Las celdas `markdown` y `raw` no son código. Si `source` es una lista, las
   líneas ya llevan su salto de línea.
3. `json.loads(texto)`, un recorrido de `cells` con un filtro por `cell_type` y
   `"".join(...)` sobre `source`.
