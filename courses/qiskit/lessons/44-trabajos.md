# Monitorear, etiquetar y guardar trabajos

Un trabajo en el servicio tiene vida propia: pasa por estados, ocupa el QPU un
tiempo distinto del que tarda en terminar y guarda resultados que puedes
recuperar días después. Vas a seguirlo, etiquetarlo y guardarlo en disco.

Necesitas conocer `Sampler` y `Estimator` y que `run` devuelve un `job`, de las
lecciones anteriores.

## El estado de un trabajo

Un trabajo pasa por varios estados: pendiente, en curso, completado, fallido o
cancelado. Desde el objeto `job` lo controlas así:

| Método                       | Para qué                    |
| ---------------------------- | --------------------------- |
| `job.status()`               | estado actual               |
| `job.job_id()`               | identificador               |
| `job.result()`               | resultados (espera)         |
| `job.wait_for_final_state()` | esperar a que termine       |
| `job.cancel()`               | cancelar (sin vuelta atrás) |

Con `service.job(id)` y el identificador lo recuperas en cualquier momento,
incluso días después.

## ¿Por qué sigue «en curso»?

A veces un trabajo que debería tardar segundos se queda mucho rato en curso. Es
normal: un trabajo pasa a en curso en cuanto empieza su preprocesamiento
clásico, no cuando entra al QPU. Ese preprocesamiento corre en paralelo para
varios trabajos, pero el QPU solo ejecuta uno a la vez, así que los demás
esperan su turno. Es la contención del QPU; también ocurre durante una
calibración.

Por eso el tiempo en curso no es tu uso: el uso y el tiempo máximo solo cuentan
el tiempo que el QPU está bloqueado para ti. En una sesión es distinto: durante
su ventana activa tienes el equipo en exclusiva.

## Uso y métricas

`service.usage()` te dice cuánto te queda en la instancia activa.
`service.jobs()` lista tus trabajos, con filtros como `created_after` o
`session_id`: puedes sumar su uso, por ejemplo de los últimos siete días. Y
`job.properties()` devuelve las propiedades del backend en el momento en que se
ejecutó tu trabajo: T1, T2, errores de lectura. También se ven en Workloads, en
el historial de calibración.

```python no-run
from datetime import datetime, timedelta

print(service.usage())
jobs = service.jobs(limit=None, created_after=datetime.now() - timedelta(days=7))
print(sum(job.usage() for job in jobs), "s en 7 días")
properties = job.properties()  # propiedades al ejecutar
print(properties.t1(0), properties.readout_error(0))
```

## Etiquetas

Para organizar experimentos, etiqueta tus trabajos: por ejemplo con la
configuración de mitigación o los parámetros usados. Se asignan antes de
ejecutar, en `options.environment.job_tags`. `update_tags` las cambia después,
pero sobrescribe: si quieres añadir una, vuelve a incluir las anteriores. Y
`service.jobs(job_tags=...)` filtra por ellas.

```python no-run
sampler.options.environment.job_tags = ["experiment-2025", "sampler-example"]
job = sampler.run([isa_circuit])
job.update_tags(["experiment-2025", "sampler-example", "127-qubit"])  # sobrescribe
service.jobs(job_tags=["experiment-2025", "sampler-example"])
```

**Piensa.** Un trabajo tiene las etiquetas `["a", "b"]` y llamas a
`job.update_tags(["c"])`. ¿Con qué etiquetas queda?

<details>
<summary>Respuesta</summary>

Solo `["c"]`. `update_tags` reemplaza la lista entera; para añadir hay que pasar
las actuales seguidas de la nueva.

</details>

## Guardar y recuperar resultados

IBM guarda los resultados de todos tus trabajos, así que puedes recuperarlos
tras reiniciar Python: `service.jobs()` filtra por fecha, backend, estado o
sesión, y `service.job(id)` recupera uno por su identificador.

Para guardarlos en disco, el módulo `json` de Python con el codificador
`RuntimeEncoder`, y se leen con `RuntimeDecoder`.

### Antes de guardar, apuesta

Guardamos un resultado local en disco y lo leemos de vuelta. ¿Qué objeto crees
que obtendremos al final y qué pasará con los conteos?

<details>
<summary>Resultado</summary>

Vuelve a ser un `PrimitiveResult` con los mismos conteos: el codificador
serializa el objeto completo y no hace falta el servicio para leerlo.

</details>

```python
import json
import os
import tempfile
from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler
from qiskit_ibm_runtime import RuntimeDecoder, RuntimeEncoder

qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
qc.measure_all()
result = StatevectorSampler(seed=3).run([qc]).result()  # o retrieved_job.result()

with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as file:
    json.dump(result, file, cls=RuntimeEncoder)
    nombre = file.name
with open(nombre) as file:
    loaded = json.load(file, cls=RuntimeDecoder)
os.unlink(nombre)
print(type(loaded).__name__, loaded[0].data.meas.get_counts())
```

```text
PrimitiveResult {'00': 515, '11': 509}
```

## Tu turno

Tres ejercicios: serializar un resultado y leerlo de vuelta, añadir una etiqueta
conservando las anteriores y guardar en disco todos los trabajos que coincidan
con unas etiquetas.

```sh
rising pull qiskit/6.37
cd 6.37-guardar-leer
rising watch
```

Los otros dos son `qiskit/6.38` y `qiskit/6.39`.

## Para pensar

- «En curso» incluye preprocesamiento y espera del QPU. ¿Cómo explicarías a
  alguien por qué su trabajo de segundos tardó veinte minutos?
- Las etiquetas son la memoria de tus experimentos. ¿Qué información meterías en
  las de tu proyecto?

## Resumen

- `job.status()`, `job_id()`, `result()`, `wait_for_final_state()` y `cancel()`
  controlan un trabajo.
- «En curso» incluye preprocesamiento clásico y espera del QPU: no es uso.
- Etiquetas: `options.environment.job_tags`, `update_tags` (sobrescribe) y
  `service.jobs(job_tags=…)`.
- Recuperar: `service.job(id)` y `service.jobs(...)`. Guardar: `RuntimeEncoder`
  y `RuntimeDecoder`.

Para seguir por tu cuenta:

- Etiqueta tres trabajos con distintas configuraciones de mitigación y
  recupéralos filtrando por etiqueta.
- Guías originales:
  [monitor-job](https://quantum.cloud.ibm.com/docs/en/guides/monitor-job),
  [add-job-tags](https://quantum.cloud.ibm.com/docs/en/guides/add-job-tags) y
  [save-jobs](https://quantum.cloud.ibm.com/docs/en/guides/save-jobs).
