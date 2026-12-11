# Pistas

1. Un PUB del Estimator es una tupla `(circuito, observables)` y `run` recibe
   una lista de PUBs.
2. `estimator.run([(isa_bell, mapeados)]).result()[0].data.evs` trae un valor
   por observable, en el mismo orden.
3. Empareja `etiquetas` con `evs` usando `dict(zip(etiquetas, evs))`.
