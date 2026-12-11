# Mide el periodo del péndulo

En `periodo.py`, escribe `periodo(theta0, dt=0.001)`: suelta en reposo un
péndulo con `g = L = 1` desde `theta0` radianes (entre 0 y π, sin incluir π),
intégralo con leapfrog con aceleración `-sin(theta)` hasta que `theta` llegue a
0 o pase a ser negativo, y devuelve el periodo completo: 4 veces el instante del
cruce.

El cruce cae entre dos pasos. Interpola entre ellos.
