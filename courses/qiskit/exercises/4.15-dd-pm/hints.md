# Pistas

1. El relleno de DD necesita saber cuánto dura cada espera, y ese dato lo
   produce un análisis previo.
2. Los dos pases viven en `qiskit.transpiler.passes.scheduling` y se ejecutan en
   el orden en que los pones en la lista.
3. El análisis recibe `target=`; el relleno recibe `target=` y `dd_sequence=`,
   una lista con dos puertas `X`.
