# Pistas

1. El péndulo tarda lo mismo en cada uno de los cuatro cuartos del vaivén, así
   que basta con medir el primero.
2. Un bucle `while True` que avanza el tiempo `t` en `dt` y termina cuando
   `theta` pasa a ser cero o negativo.
3. Si `theta` pasa de positivo a negativo en un paso, la fracción del paso hasta
   el cruce es `theta` dividido entre la diferencia de los dos valores.
