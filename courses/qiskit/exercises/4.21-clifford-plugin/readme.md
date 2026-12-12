# Plugin de síntesis Clifford

Completa `MiClifford.run`: recibe en `high_level_object` el `Clifford`;
`coupling_map`, `target`, `qubits` y `options` describen el chip y las opciones
del método, y este plugin no los usa. Si el `Clifford` tiene 3 qubits o menos,
devuelve su circuito con `synth_clifford_bm`; si tiene más, devuelve `None` para
que el transpilador pruebe el siguiente método. Trampa: `None` es la señal de
«paso»; no lances un error ni devuelvas un circuito vacío.
