# Programa QASM con fase

`programa_fase(angulo)` devuelve un programa OpenQASM con una Hadamard en cada
qubit y una `cz`. Corrígelo: cambia la `cz` por una fase controlada `cu1` del
ángulo `angulo`, para que la amplitud de $|11\rangle$ sea
$e^{i\,\text{angulo}}/2$ y las demás no cambien.
