# Mitigate the readout error

Complete `ev_zz(mitigate)`. It estimates $\langle ZZ\rangle$ of the Bell state
with an `Estimator` on `fake_manila`. It turns `resilience.measure_mitigation`
on when `mitigate` is true and off when it is false. It returns a `float`. The
ideal value is 1, and the mitigated version should come closer.
