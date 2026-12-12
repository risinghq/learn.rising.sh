# Guarda resultados por etiqueta

Escribe `guardar_por_etiqueta(servicio, etiquetas, carpeta)` para serializar
cada resultado de `servicio.jobs(job_tags=etiquetas)` en `<job_id>.json`, y
`cargar(carpeta, job_id)` para leerlo. Devuelve los IDs guardados.
