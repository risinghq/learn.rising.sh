# Hito 7: la guardia de uso

Completa `guardia(n, J, h, dt, pasos, disparos, restante_s, activado)`:
transpila y programa en `FakeFez` los circuitos de 1 a `pasos` pasos y devuelve
`(permitido, uso_s)`. Cada circuito cuesta
`ceil(2 + (duración + espera) · disparos)` segundos, y la espera es el `reset`
del qubit 0 más el `default_rep_delay` del backend. La trampa: solo se permite
el envío si el interruptor está activo y el uso cabe en `restante_s`.
