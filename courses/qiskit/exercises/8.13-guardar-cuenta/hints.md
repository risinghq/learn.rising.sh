# Pistas

1. `save_account` escribe la cuenta en un archivo JSON; `saved_accounts` la lee
   de vuelta.
2. Pasa `filename=archivo`, el nombre de la cuenta en `name`, la clave en
   `token` y la instancia en `instance`.
3. Abre `archivo` con `Path(archivo).read_text()` y mira si puedes leer la
   clave.
