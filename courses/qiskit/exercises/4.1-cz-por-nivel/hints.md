# Pistas

1. Transpilar es construir el pass manager del nivel pedido para ese chip y
   ejecutarlo sobre el circuito.
2. El pass manager prediseñado vive en `qiskit.transpiler`; se construye con el
   nivel y el backend, y la semilla fija el resultado del routing.
3. `generate_preset_pass_manager` recibe el nivel, `backend=` y
   `seed_transpiler=`; el circuito transpilado sale de su método `run`.
