# Pistas

1. Es el mismo leapfrog de la primera lección, con las dos componentes de la
   posición y de la velocidad.
2. Define una función aparte que calcule la aceleración de una posición
   `(x, y)`, y llámala una vez por paso, tras mover la posición.
3. La aceleración es `-x / r3`, `-y / r3`, con `r3` igual a
   `(x * x + y * y) ** 1.5`.
