# Pistas

1. La versión no se escribe a mano: se lee del paquete instalado.
2. `version` de `importlib.metadata`, ya importada, devuelve la versión de un
   paquete por su nombre.
3. Arma el texto con una f-string que use `nombre`, `version(paquete)` y `anio`.
