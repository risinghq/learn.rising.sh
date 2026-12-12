# ZNE con una exponencial

Con ruido despolarizante cada puerta multiplica el valor por $(1-\lambda)$, así
que los puntos siguen una exponencial $E(c) = E_0\,e^{-\gamma c}$ y no una
recta. `extrapolar_exp(factores, valores)` debe devolver $E_0$, pero ajusta una
recta. Arréglala: con los puntos del GHZ el error debe bajar de $10^{-3}$.
