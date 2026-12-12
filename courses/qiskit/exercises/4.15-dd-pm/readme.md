# Pass manager con DD

Rellena `dd_pm` con **dos pases**, en este orden: `ALAPScheduleAnalysis` y
`PadDynamicalDecoupling`. Los dos reciben `target=objetivo`, y el segundo,
además, `dd_sequence` con la secuencia X, X. El circuito `programado` ya tiene
tiempos asignados. Trampa: el análisis de tiempos va antes del relleno; al
revés, el relleno no sabe cuánto dura cada espera.
