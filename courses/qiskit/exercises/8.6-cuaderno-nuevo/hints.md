# Pistas

1. Es el camino inverso del ejercicio anterior: de una lista de celdas a un
   diccionario y de ahí a texto.
2. Cada celda lleva `cell_type`, `metadata` y `source`; solo las de código
   añaden `execution_count` y `outputs`.
3. `texto.splitlines(keepends=True)` parte el texto conservando los saltos;
   `json.dumps` devuelve el cuaderno completo.
