# Pistas

1. La guardia calcula el coste aunque vaya a bloquear el envío, y cada disparo
   espera al reset.
2. Lee la duración del reset en `backend.target`, y une las dos condiciones en
   el `return`.
3. Las formas son `backend.target["reset"][(0,)].duration + backend.___` y
   `activado and uso_s <= ___`.
