# Pistas

1. `BackendSamplerV2` envuelve un backend en la interfaz de las primitivas.
2. Solo cambia la línea que crea `sampler`; la llamada a `run` y el resto del
   programa se quedan igual.
3. El constructor recibe el backend con el argumento `backend=`.
