# Tiempo restante en la ventana

`restante(usos, hoy, tope=600)` resta todo el consumo del tope. Corrígelo: solo
cuenta los usos de la ventana móvil de 28 días que termina `hoy`. Cada uso es
una pareja `[fecha, segundos]` con la fecha en formato ISO.
