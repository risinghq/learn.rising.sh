# Pistas

1. Si $\langle ZZ\rangle = f^d$, entonces $\ln\langle ZZ\rangle = d\,\ln f$: una
   recta en $d$.
2. `np.polyfit(ds, np.log(valores), 1)` devuelve la pendiente primero, y la
   pendiente es $\ln f$.
3. `pendiente, _ = np.polyfit(ds, ___, 1)` y `return float(___(pendiente))`;
   para `tasa`, despeja $r$ de $f = e^{-2r}$.
