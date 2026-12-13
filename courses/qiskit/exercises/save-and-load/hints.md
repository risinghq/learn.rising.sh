# Hints

1. Use a temporary file so the function leaves no data in the project.
2. `json.dump(result, file, cls=RuntimeEncoder)` writes the Qiskit object.
3. Read the file with `json.load(file, cls=RuntimeDecoder)` and return
   `type(loaded).__name__` and its counts.
