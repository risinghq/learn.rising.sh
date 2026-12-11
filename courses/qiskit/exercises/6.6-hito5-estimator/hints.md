# Pistas

1. Un PUB reúne un circuito y el observable que quieres medir.
2. Crea el `Estimator` con `mode=backend` y fija `default_shots` y
   `simulator.seed_simulator` en sus opciones.
3. La forma es `estimator.run(list(zip(___, ___))).result()` y después
   `float(pub.data.evs)` por resultado.
