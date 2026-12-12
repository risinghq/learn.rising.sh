# Hito 6: mide la magnetización

`magnetizacion_medida(n, J, h, dt, pasos, disparos)` ya mide la cadena de
Trotter en un simulador con el ruido de `FakeManilaV2`. Completa el final:
convierte las cuentas en ⟨M⟩ = (1/n) Σᵢ ⟨Zᵢ⟩. La trampa: el qubit 0 es el bit de
la derecha de cada cadena.
