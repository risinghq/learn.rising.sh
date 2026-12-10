# Pistas

1. Leapfrog alterna medio paso de velocidad, un paso de posición y otro medio
   paso de velocidad.
2. Las tres líneas van dentro de un bucle que se repite `pasos` veces. La
   aceleración es `-x`, con la `x` de ese momento.
3. Cada medio paso de velocidad tiene la forma `v -= 0.5 * dt * ...`. El paso de
   posición, `x += dt * ...`.
