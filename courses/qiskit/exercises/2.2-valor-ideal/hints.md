# Pistas

1. El transpilador puede poner el qubit 0 de tu circuito en otro qubit del chip.
2. El observable tiene que actuar sobre los qubits donde acabó el circuito, no
   sobre los virtuales.
3. El circuito ISA recuerda esa asignación en su atributo `layout`: pásalo a
   `apply_layout` del observable.
