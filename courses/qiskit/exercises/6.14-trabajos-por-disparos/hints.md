# Pistas

1. Un trabajo es una llamada a `run`: los PUBs de la misma llamada comparten
   disparos.
2. Si cada número de disparos tiene su propia llamada a `run`, ninguna mezcla
   valores.
3. Recorre `(64, 128)` y llama a `sampler.run([(isa, None, s)])` en cada vuelta.
