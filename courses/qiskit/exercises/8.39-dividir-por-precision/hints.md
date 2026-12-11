# Pistas

1. Cada valor de precisión es un trabajo, sin importar cuántos PUBs tenga.
2. Un diccionario de precisión a lista de nombres agrupa y recuerda el orden de
   aparición.
3. `grupos.setdefault(precision, []).append(nombre)` y al final
   `list(grupos.values())`.
