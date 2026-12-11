# Pistas

1. Una puerta propia se define con `gate nombre a, b { ... }` antes de usarla.
2. El cuerpo va entre las llaves, con una instrucción por puerta y un punto y
   coma al final de cada una.
3. Dentro del cuerpo, los qubits son los argumentos de la puerta: `a` y `b`, no
   `q[0]` ni `q[1]`.
