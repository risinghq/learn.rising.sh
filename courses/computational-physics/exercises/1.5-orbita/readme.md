# Avanza un planeta

En `orbita.py`, escribe `orbita(x, y, vx, vy, dt, pasos)`: integra con leapfrog
un planeta con $GM = 1$ (aceleración $-\vec r / r^3$) y devuelve la tupla
`(x, y, vx, vy)` tras `pasos` pasos.

La aceleración con que termina un paso es la del principio del siguiente.
