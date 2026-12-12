# Hito 5: ejecuta con Estimator

Completa `ejecutar(n, J, h, dt, pasos, disparos)`: ejecuta los circuitos ya
transpilados con el `Estimator` de `qiskit_ibm_runtime` en modo `FakeManilaV2`,
con `disparos` y `seed_simulator=5`, y devuelve ⟨M⟩ de cada circuito como
`float`. La trampa: cada observable debe ir con el circuito cuyo `layout` ya
aplicaste, un PUB por pareja.
