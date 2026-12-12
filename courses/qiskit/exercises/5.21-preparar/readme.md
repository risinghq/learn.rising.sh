# Prepara una primitiva

Completa `preparar(primitiva, tecnicas)`: recibe `"estimator"` o `"sampler"` y
un conjunto de técnicas (`"dd"`, `"twirling"` de puertas, `"trex"` y `"zne"`), y
devuelve esa primitiva con las técnicas activadas. Una técnica que no pides no
se activa. Un `Sampler` no tiene mitigación de expectativas: si le pides
`"trex"` o `"zne"`, lanza `ValueError`.
