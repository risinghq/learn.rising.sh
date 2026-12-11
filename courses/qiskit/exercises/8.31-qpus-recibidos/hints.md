# Pistas

1. La opción `--qpu=` lleva los nombres separados por comas, sin espacios.
2. Busca esa opción con una expresión regular y separa el texto con
   `split(",")`.
3. Conserva solo los nombres que aparecen en algún recurso de `config`,
   recorriendo la lista pedida.
