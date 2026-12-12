# Un modelo de ruido propio

NEAT acepta un modelo de Aer. El de abajo pone un error despolarizante `p_cx` en
cada CNOT del backend. Cambia `p_cx` para que tu modelo dé más diferencia media
a 3 capas que el modelo del backend, un diagnóstico más pesimista.
