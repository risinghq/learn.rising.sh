# Colas, tiempos y costos

Cuando envías un trabajo, entra en la cola del procesador junto con los de todos
los usuarios. Esta página explica quién decide el orden, qué cuenta como uso,
cómo estimarlo antes de enviar y qué límites se aplican.

El cálculo corre sobre el backend falso `FakeFez`, sin cuenta.

## El reparto justo

El orden de la cola lo decide un planificador de reparto justo, _fair share_:

- Su unidad es la **instancia**: cada una recibe una asignación de tiempo y se
  cuenta su uso en una ventana móvil de 28 días. En el plan Flex se compara el
  uso total con la asignación.
- Cuando el QPU queda libre, el planificador elige la instancia que menos ha
  usado en proporción a su asignación.

Así nadie monopoliza el equipo: con el doble de minutos asignados, una instancia
ejecuta el doble de trabajos.

## Qué cuenta como uso

El uso es el tiempo durante el cual el QPU está bloqueado para tus trabajos:

| Modo    | Uso                                        |
| ------- | ------------------------------------------ |
| Trabajo | tiempo de QPU bloqueado                    |
| Lote    | suma de los tiempos bloqueados             |
| Sesión  | tiempo de reloj activo, aunque esté ociosa |

En una sesión cuenta todo el tiempo activo porque el equipo está reservado para
ti.

Los trabajos fallidos o cancelados: si falló por un error del sistema, no
cuentan; si falló por un error tuyo o lo cancelaste, cuenta lo consumido hasta
entonces. En sesiones siempre cuenta el tiempo activo.

El consumo real se consulta con `job.usage()`, `batch.usage()` o
`session.usage()`.

## Estimar el uso

Antes de enviar puedes aproximar el uso con una fórmula:

$$\text{uso}\approx 2\,\text{s}+(\text{rep\_delay}+\text{circuito})\times N_{\text{ejecuciones}}$$

Unos dos segundos de sobrecarga por subtrabajo, más el `rep_delay` sumado a la
duración del circuito, multiplicado por el número de ejecuciones: circuitos por
disparos, contando los que genera el _broadcasting_ de parámetros.

Sin mitigación avanzada ni `rep_delay` propio, una regla rápida es $2 +
0{,}00035 \times N_{\text{ejecuciones}}$ segundos. Ojo: la mitigación añade
circuitos: PEA y PEC generan muchos más, por el aprendizaje de ruido.

### Antes de calcular, apuesta

Ponemos la fórmula a prueba con el circuito más pequeño que conocemos: un estado
de Bell, con una Hadamard, una CNOT y la medición. Lo ejecutamos con 4096
disparos en Fez, que es un procesador rápido. ¿Cuántos segundos de QPU crees que
usará?

<details>
<summary>Resultado</summary>

Algo más de 3 segundos, que redondeamos hacia arriba a 4.

</details>

## El cálculo

Lo calculamos con la duración del circuito programado y la del reset:

```python
import math
from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez

backend = FakeFez()
qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
qc.measure_all()
pm = generate_preset_pass_manager(
    target=backend.target, optimization_level=0, scheduling_method="alap"
)
duracion = pm.run(qc).estimate_duration(backend.target, unit="s")
duracion += backend.target["reset"][(0,)].duration + backend.default_rep_delay
print(f"{math.ceil(2 + duracion * 4096)} s")
```

```text
4 s
```

La sobrecarga de 2 segundos pesa el doble que las 4096 ejecuciones juntas, que
duran cerca de un cuarto de milisegundo cada una.

**Calcula.** Un PUB con un circuito y parámetros de forma `(4, 1)`, con 2000
disparos. ¿Cuántas ejecuciones cuenta?

<details>
<summary>Respuesta</summary>

8000: el broadcasting genera 4 circuitos, y $4 \times 2000 = 8000$.

</details>

## Reducir el uso

- Ejecuta solo los disparos que necesitas: el costo crece con ellos; en
  Estimator, más precisión significa más disparos.
- Fija límites de tiempo.
- Usa solo la supresión y mitigación necesarias.
- Si repites los mismos circuitos con PEA o PEC, aprende el modelo de ruido una
  vez y reutilízalo, aunque caduca cuando el equipo deriva.

## Tiempo máximo de ejecución

El servicio impone un máximo de 3 horas por trabajo; si se supera, el trabajo se
cancela con `RuntimeJobMaxTimeoutError`. Puedes fijar uno menor con
`max_execution_time`, en segundos: gana el menor de los dos. Ese límite se mide
en uso de QPU, no en tiempo de reloj.

```python no-run
estimator.options.max_execution_time = 2500  # segundos de QPU
print(job.metrics()["usage"]["quantum_seconds"])
```

`job.metrics()` te dice cuántos segundos cuánticos consumió un trabajo
terminado. Lotes y sesiones tienen además un tiempo de vida máximo, el TTL.

## Límites de cada trabajo

Antes de entrar en la cola, cada trabajo se valida contra unos límites, para que
no falle después de esperar. Se aplican por trabajo, no por PUB, y después de
contar lo que añaden opciones como el desacoplamiento dinámico o ZNE:

| Límite                             | Valor                                                      |
| ---------------------------------- | ---------------------------------------------------------- |
| ejecuciones (Sampler)              | 10 millones · circuitos × disparos                         |
| instrucciones de control por qubit | 26,8 millones (rz 1 · sx 2 · cz 5 · measure 10 · reset 17) |
| por circuito                       | 30 M RZ · 20 M SX · 5 M de dos qubits                      |

Ojo con ZNE por plegado: multiplica las puertas de dos qubits por la suma de los
factores de ruido.

## Ver el costo

En la página de instancias se muestra el uso de cada instancia. Su significado
depende del plan:

| Plan           | «Instance usage» muestra          |
| -------------- | --------------------------------- |
| Open · Premium | últimos 28 días                   |
| Pay-As-You-Go  | desde la creación de la instancia |
| Flex           | desde el inicio del contrato      |

Y en la página Workloads, la columna Usage muestra el consumo de cada trabajo.

## Tu turno

Ahora estimas el costo antes de enviar un trabajo. El primer ejercicio calcula
el uso de un Bell con la fórmula:

```sh
rising pull qiskit/8.22
cd 8.22-uso-bell
rising watch
```

Los otros dos son `qiskit/8.23` (`8.23-ejecuciones-pub`, contar todas las
ejecuciones de un PUB con broadcasting, a partir de `pub.shape` y `pub.shots`) y
`qiskit/8.24` (`8.24-estimar-uso`, convertir la fórmula en una función para
cualquier circuito).

## Para pensar

- Tu plan Open tiene 10 minutos y un experimento se estima en 30 segundos. ¿Qué
  otros costos tendrías en cuenta antes de enviarlo?
- ¿Qué reducirías primero para gastar menos: disparos, circuitos o profundidad?
  Justifica con la fórmula.

## Resumen

- Cola: planificador de reparto justo por instancia, en una ventana móvil de 28
  días.
- Uso: tiempo que el QPU está bloqueado; en sesiones, todo el tiempo activo.
- Estimación: $2\,\text{s} + (\text{rep\_delay} +
  \text{circuito})\times\text{ejecuciones}$.
- Límites: `max_execution_time` hasta 3 h, 10 millones de ejecuciones, $26{,}8$
  millones de instrucciones de control por qubit.

Para seguir por tu cuenta:

- Estima con la fórmula el uso de un PUB de 10 juegos de parámetros con 4096
  disparos y compáralo con `job.usage()` tras ejecutarlo.
- Calcula las instrucciones de control por qubit de un GHZ de 50 qubits
  transpilado para `FakeFez`.
- Guías originales:
  [fair-share-scheduler](https://quantum.cloud.ibm.com/docs/en/guides/fair-share-scheduler)
  · [view-cost](https://quantum.cloud.ibm.com/docs/en/guides/view-cost) ·
  [estimate-job-run-time](https://quantum.cloud.ibm.com/docs/en/guides/estimate-job-run-time)
  · [minimize-time](https://quantum.cloud.ibm.com/docs/en/guides/minimize-time)
  ·
  [max-execution-time](https://quantum.cloud.ibm.com/docs/en/guides/max-execution-time)
  · [job-limits](https://quantum.cloud.ibm.com/docs/en/guides/job-limits).
