# La mejor de varias semillas

Completa `mejor_de(qc, semillas)`: recibe un circuito `qc` y un iterable
`semillas`, transpila `qc` con `transpilar(qc, semilla)` para cada semilla y
devuelve el circuito transpilado con menos `cx`. Trampa: devuelves el circuito,
no su cuenta ni la semilla, y `semillas` puede ser un `range` o un generador,
que se recorre una sola vez.
