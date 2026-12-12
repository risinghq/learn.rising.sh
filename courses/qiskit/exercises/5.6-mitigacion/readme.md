# Mitiga el error de lectura

Completa `ev_zz(mitigar)`: estima $\langle ZZ\rangle$ del estado de Bell con un
`Estimator` sobre `fake_manila`, activando `resilience.measure_mitigation`
cuando `mitigar` es verdadero y desactivándolo cuando es falso. Devuelve un
`float`. El valor ideal es 1: la versión mitigada debe acercarse más.
