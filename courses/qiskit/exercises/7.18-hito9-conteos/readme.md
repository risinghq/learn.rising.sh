# Hito 9: magnetización desde conteos

Completa `magnetizacion(conteos, n)`:
`magnetizacion_conteos(n, J, h, dt, pasos, disparos)` ya mide la cadena con el
`Sampler` del lado del cliente sobre `FakeManilaV2` y te pasa las cuentas.
Convierte las cadenas de bits y sus frecuencias en ⟨M⟩ = (1/n) Σᵢ ⟨Zᵢ⟩, donde
`0` aporta `+1` y `1` aporta `-1`. La trampa: normaliza por los disparos de las
cuentas y por los `n` espines.
