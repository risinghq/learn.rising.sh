# Pistas

1. Entre un disparo y el siguiente, el qubit se reinicia y espera; ese tiempo
   también es de QPU.
2. La variable `espera` ya suma el `reset` y `default_rep_delay`; falta usarla
   en la línea marcada.
3. La forma es `uso += (___ + ___) * disparos`.
