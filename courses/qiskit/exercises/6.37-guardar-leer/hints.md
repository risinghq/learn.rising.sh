# Pistas

1. Usa un archivo temporal para que la función no deje datos en el proyecto.
2. `json.dump(resultado, archivo, cls=RuntimeEncoder)` escribe el objeto de
   Qiskit.
3. Lee el archivo con `json.load(archivo, cls=RuntimeDecoder)` y devuelve
   `type(leido).__name__` y sus conteos.
