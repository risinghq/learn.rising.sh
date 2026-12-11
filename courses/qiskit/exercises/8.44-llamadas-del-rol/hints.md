# Pistas

1. `ENDPOINTS` guarda parejas de llamada y permiso que ese permiso abre.
2. Recorre `ENDPOINTS` y quédate con las llamadas cuyo permiso aparece en `rol`.
3. Una lista por comprensión con `for llamada, permiso in ENDPOINTS` y la
   condición `permiso in rol`.
