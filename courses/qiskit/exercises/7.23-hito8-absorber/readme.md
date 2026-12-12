# Hito 8: absorbe capas

Completa `recortar(n, J, h, dt, pasos, k)`: corta la cadena en capas y lleva las
últimas `k` al observable con `backpropagate`. Devuelve el circuito que queda y
el observable nuevo, que dan el mismo ⟨M⟩. `absorber` usa `recortar` para buscar
el primer `k` que deja como mucho 100 términos y reduce la profundidad
transpilada al 75 % o menos. La trampa: el circuito corto también lleva las
capas que `backpropagate` no pudo absorber.
