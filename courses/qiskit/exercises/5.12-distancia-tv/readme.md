# Distancia de variación total

Completa `distancia_tv(a, b)`: recibe dos diccionarios de conteos
`{cadena: disparos}` y devuelve su distancia de variación total,
$\mathrm{TV}(a,b) = \tfrac12 \sum_x |p_a(x) - p_b(x)|$, donde $p(x)$ es la
fracción de disparos de la cadena $x$. La suma recorre todas las cadenas que
aparezcan en alguno de los dos conteos, y los conteos pueden tener distinto
número de disparos. Vale 0 si son iguales y 1 si no comparten ninguna cadena.
Por ejemplo, `{'00': 3, '11': 1}` contra `{'00': 1, '11': 1}` da `0.25`.
