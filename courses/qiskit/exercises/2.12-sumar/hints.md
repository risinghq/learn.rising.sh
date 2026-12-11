# Pistas

1. Hay tres pasos: preparar los dos números, añadir el sumador y medir los
   qubits donde queda la suma.
2. El circuito ya tiene los registros creados; el orden en que los pasas al
   sumador es el de `qc.qubits`.
3. `initialize` acepta un entero y los qubits donde escribirlo; `append` coloca
   una puerta sobre una lista de qubits, y `measure` acepta una lista de qubits
   para llenar un registro.
