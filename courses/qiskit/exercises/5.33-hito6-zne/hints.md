# Pistas

1. Una exponencial se vuelve lineal al tomar logaritmos, y el plegado solo
   amplifica el ruido si sobrevive al transpilador.
2. En `plegar`, repite `k` veces: barrera, `qc.inverse()`, barrera, `qc`. En
   `extrapolar`, usa `np.polyfit` de grado 1.
3. Las formas son `out.compose(___, inplace=True)` tras cada `out.barrier()` y
   `np.polyfit(factores, np.log(___), 1)`.
