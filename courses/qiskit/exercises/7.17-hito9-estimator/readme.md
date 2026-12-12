# Hito 9: migra el Estimator

Migra `medir(n, J, h, dt, pasos)`: mide ⟨M⟩ tras 1, …, `pasos` pasos de Trotter
en `FakeManilaV2`, con ruido. Corrige la importación de `Estimator` para usar la
implementación del lado del cliente de `qiskit_ibm_runtime`; el resto del código
no cambia.
