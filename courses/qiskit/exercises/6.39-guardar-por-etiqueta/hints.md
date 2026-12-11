# Pistas

1. `servicio.jobs(job_tags=etiquetas)` ya filtra los trabajos.
2. Construye cada ruta con `Path(carpeta) / f'{job.job_id()}.json'`.
3. Usa `RuntimeEncoder` al guardar, `RuntimeDecoder` al cargar y añade cada ID a
   la lista.
