# Pistas

1. El exportador antiguo supone que `qelib1.inc` trae `rxx`, pero no la trae.
2. `qasm2.loads` tiene un argumento `custom_instructions` para declarar las
   puertas que el programa no define.
3. El propio módulo `qasm2` trae ya hecha la lista de puertas de los
   exportadores antiguos; búscala con `dir(qasm2)`.
