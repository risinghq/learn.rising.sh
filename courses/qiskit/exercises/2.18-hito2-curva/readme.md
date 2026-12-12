# Hito 2: la curva de Trotter

Escribe `curva_trotter(n, J, h, dt, K)`: devuelve la lista de $M_Z =
\frac{1}{n}\sum_i \langle Z_i\rangle$ tras 0, 1, …, `K` pasos de Trotter desde
`|0...0⟩`. Cada paso pone `rzz` en cada enlace y `rx` en cada espín. Son `K + 1`
números y el primero vale 1. Cuidado con el ángulo: Qiskit gira la mitad del
ángulo que le pasas, así que cada puerta lleva el doble de `J · dt` o de
`h · dt`. La curva debe quedar a menos de 0.02 de la evolución exacta.
