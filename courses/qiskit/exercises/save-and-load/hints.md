# Hints

1. Use a temporary file so the function leaves no data in the project.
2. `json` cannot write a Qiskit result by itself. `json.dump` and `json.load`
   take a `cls` argument, and Qiskit Runtime ships an encoder and a decoder.
3. Return the name of the loaded object's class and its counts.
