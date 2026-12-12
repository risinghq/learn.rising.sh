# Guarda y carga circuitos QPY

Escribe dos funciones, sin tocar el disco. `guardar(circuito)` recibe un
`QuantumCircuit` y devuelve los `bytes` de su archivo QPY. `cargar(datos)`
recibe esos `bytes` y devuelve el `QuantumCircuit` que contienen. Ojo:
`qpy.load` devuelve una lista de circuitos, no un circuito.
