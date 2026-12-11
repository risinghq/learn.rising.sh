# Pistas

1. `ANY` no es un backend: es una señal de que se permiten todos los del plan.
2. Hay dos casos: la lista es exactamente `["ANY"]`, o es otra cosa.
3. Compara la lista entera con `["ANY"]`, no la pertenencia, para que una lista
   vacía siga vacía.
