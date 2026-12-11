# Pistas

1. Recorre `qc.data` y mira `inst.operation.name`.
2. Las ramas están en `op.blocks`; al recorrerlas puedes saber si ya estás
   dentro de un `if`.
3. La condición de un `if` está en `op.condition`: rechaza un registro cuyo
   `size` sea mayor que 32.
