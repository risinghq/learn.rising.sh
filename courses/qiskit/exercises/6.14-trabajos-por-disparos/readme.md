# Un trabajo por disparos

Con el `Sampler`, todos los PUBs de un trabajo deben tener el mismo número de
disparos, y el código que pide 64 para uno y 128 para otro en el mismo `run`
falla. Arréglalo conservando los dos números: un trabajo por cada uno.
