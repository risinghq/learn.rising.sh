# Los pesos de PEC

Un canal despolarizante de un qubit multiplica cada Pauli ($X$, $Y$, $Z$) por
$1-\lambda$ y deja $I$ igual. Para invertirlo, PEC lo escribe como combinación
de insertar $I$ (peso $a$) o una Pauli $X$, $Y$ o $Z$ (peso $b$ cada una).
Escribe `pesos_pec(lam)`: recibe $\lambda$ y devuelve `(a, b)` con $a + 3b = 1$
(la identidad se conserva) y $a - b = \frac{1}{1-\lambda}$ (cancela el factor de
las Paulis). Un peso sale negativo: por eso hay que muestrear. Por ejemplo, con
$\lambda = 0{,}05$ el sobrecoste por puerta $\gamma = |a| + 3|b|$ vale 1,0789.
