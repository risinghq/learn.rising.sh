# Pistas

1. Los observables y los parámetros se combinan por difusión (_broadcasting_):
   el resultado tiene la forma de la difusión de sus dos formas.
2. `mapeados` tiene forma (3, 1) y `parametros`, (100, 2): cada juego de
   parámetros ocupa el último eje y los observables, el primero.
3. `estimator.run([(isa, mapeados, parametros)]).result()[0].data.evs` devuelve
   el arreglo; su forma es (3, 100).
