# Hito 10: el informe

Completa `informe(n, J, h, T, pasos, disparos, semilla, qpu, anio)`: devuelve
Markdown con parámetros, una tabla
`| t | exacta | Trotter | Trotter con ruido |`, versiones y citas. Falta la
columna con ruido: ⟨M⟩ desde los conteos simulados con el ruido de
`FakeManilaV2`. Con un `qpu` añade la frase del procesador con sus datos; para
`ibm_fez`, versión `1.2.8` y familia `Heron` es «In this paper we used `ibm_fez`
(v1.2.8), an IBM Quantum Heron processor.». Con `None`, omítela.
