# Repeat until you measure one

Write `until_one()`. It returns a circuit with 1 qubit `q` and 1 bit `c`
(already created). The circuit flips the coin and repeats with `while_loop`
until it measures 1, without any X gate. The loop repeats while its condition
holds, not until it holds. The bit must be measured before the loop starts.
