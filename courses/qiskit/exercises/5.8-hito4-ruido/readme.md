# Hito 4: la curva con ruido

`curva_ruidosa(n, J, h, dt, pasos, p)` mide ⟨M⟩ con el `EstimatorV2` de Aer tras
0, 1, …, `pasos` pasos de Trotter. Completa el modelo de ruido: un error
despolarizante de dos qubits, con probabilidad `p`, en cada `cx`.
