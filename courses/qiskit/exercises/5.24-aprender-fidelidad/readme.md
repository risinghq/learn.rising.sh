# Aprende la fidelidad de una capa

Completa `aprender_fidelidad(ds, valores)`: recibe las profundidades `ds` y los
$\langle ZZ\rangle$ medidos `valores`, que siguen $\langle ZZ\rangle(d) =
f^{\,d}$, y devuelve $f$ ajustando una recta a $\ln\langle ZZ\rangle$ con todos
los puntos. Después calcula en `tasa` el valor de $r$ para el único término `XI`
que reproduce esa fidelidad de $ZZ$: $f = e^{-2r}$. Por ejemplo, con
`ds = [1, 2]` y `valores = [0.9, 0.81]` devuelve `0.9`.
