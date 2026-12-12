# Un cuaderno nuevo

Escribe `cuaderno_nuevo(celdas)`: `celdas` es una lista de pares
`[tipo, texto]`, con tipo `markdown` o `code`. Devuelve el texto JSON de un
cuaderno con `nbformat` 4 y `nbformat_minor` 5, `metadata` vacío y una celda por
par. En cada celda, `source` es la lista de líneas del texto, con su salto de
línea. Las celdas de código llevan `execution_count` nulo y `outputs` vacío.
