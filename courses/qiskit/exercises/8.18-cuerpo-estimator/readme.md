# Cuerpo de un trabajo Estimator

Escribe `cuerpo_estimator(isa, observable, opciones)`: devuelve el diccionario
del trabajo con `program_id` (`"estimator"`), `backend` (`"ibm_fez"`) y `params`
con la lista `pubs` de un PUB `[qasm, observable, None]` y las `options`. Dos
trampas: el observable pasa por `apply_layout(isa.layout)`, porque el circuito
transpilado tiene los cinco qubits del procesador, y en JSON es un diccionario
`{cadena de Pauli: coeficiente}` con coeficientes `float`, no complejos.
