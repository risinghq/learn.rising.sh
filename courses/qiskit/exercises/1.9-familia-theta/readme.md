# Familia de circuitos en theta

Completa `base` una sola vez: una RX con el parámetro `theta` en el qubit 0, una
CX de 0 a 1 y la medición de todo. Después llena `familia` con 21 circuitos
derivados de `base`, con $\theta$ de 0 a $\pi$ (los dos extremos incluidos),
para que $P(11)=\sin^2(\theta/2)$. Trampa: ningún circuito de `familia` conserva
`theta` libre, pero `base` sí lo conserva.
