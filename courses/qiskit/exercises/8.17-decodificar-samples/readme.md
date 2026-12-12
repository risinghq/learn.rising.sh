# Decodifica los resultados de Sampler

Los resultados de Sampler por REST llegan como números hexadecimales, uno por
disparo, como `'0x1'`. `decodificar` los convierte a cadenas de bits, pero
`'0x1'` sale como `'1'` y debería ser `'01'`. Arréglala para que rellene con
ceros hasta `n_bits` y los conteos coincidan con `get_counts()`.
