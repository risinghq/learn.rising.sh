# Pistas

1. El observable de un PUB se envía como un diccionario de cadenas de Pauli a
   coeficientes; el circuito, como texto OpenQASM 3.
2. `observable.apply_layout(isa.layout)` da las cadenas de cinco letras;
   `.paulis.to_labels()` y `.coeffs.real.tolist()` dan las etiquetas y los
   números.
3. Une etiquetas y coeficientes con `dict(zip(...))` y el circuito con
   `qiskit.qasm3.dumps(isa)`.
