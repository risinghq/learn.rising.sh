# Hito 7: el lote de trabajos

Corrige `lote(n, J, h, dt, pasos)`: dentro de un `Batch` sobre `FakeBelemV2`,
envía un trabajo del `Estimator` por cada número de pasos de 1 a `pasos` y
devuelve ⟨M⟩ de cada uno, con ruido. Hoy solo envía el primer paso.
