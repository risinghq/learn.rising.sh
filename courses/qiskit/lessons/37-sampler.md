# Sampler en hardware

`Sampler` muestrea los bits de salida de un circuito. Vas a ejecutarlo con
circuitos parametrizados, a leer sus resultados y su metadata de tiempos, y a
controlar los disparos.

Necesitas conocer `Estimator` y las opciones de las primitivas, de las dos
lecciones anteriores.

## Usar Sampler

Los pasos son los mismos que con `Estimator`, con una diferencia: el circuito
debe tener mediciones, porque lo que devuelve son los bits medidos. Acepta
circuitos parametrizados y también circuitos dinámicos.

```python no-run
from qiskit.circuit.library import efficient_su2

circuit = efficient_su2(127, entanglement="linear")
circuit.measure_all()
param_values = np.random.rand(circuit.num_parameters)
isa_circuit = generate_preset_pass_manager(optimization_level=1, backend=backend).run(circuit)

sampler = Sampler(mode=backend)
job = sampler.run([(isa_circuit, param_values)])
```

## Entradas y salidas

El PUB de `Sampler` es `(circuito, parámetros, disparos)`. La salida es un
`SamplerPubResult` por PUB, con un `BitArray` por registro clásico. Todo el
posprocesamiento con `BitArray` que viste al simular funciona igual.

En hardware, un GHZ de cinco qubits ya no da solo `00000` y `11111`: aparecen
cadenas con algún bit cambiado por el ruido.

```python
from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.executor_sampler import Sampler
from qiskit_ibm_runtime.fake_provider import FakeBelemV2

backend = FakeBelemV2()
ghz = QuantumCircuit(5)
ghz.h(0)
for i in range(4):
    ghz.cx(i, i + 1)
ghz.measure_all()
isa = generate_preset_pass_manager(backend=backend, optimization_level=1, seed_transpiler=42).run(
    ghz
)
sampler = Sampler(mode=backend)
sampler.options.simulator.seed_simulator = 5
result = sampler.run([isa]).result()
conteos = result[0].data.meas.get_counts()
ideales = conteos.get("00000", 0) + conteos.get("11111", 0)
total = sum(conteos.values())
print(ideales, total, round(1 - ideales / total, 2))
```

```text
3286 4096 0.2
```

De 4096 disparos, 3286 salieron perfectos: un 20 % lleva ruido. En la guía
original, un GHZ de 10 qubits en un QPU real con 4096 disparos sale 1680 veces
en todo ceros y 1467 en todo unos; el resto se reparte entre muchas cadenas con
errores.

`get_bitstrings()` devuelve cada disparo como una cadena de bits, en orden:

```python
print(result[0].data.meas.get_bitstrings()[:8])
```

```text
['11111', '00000', '00000', '11111', '11111', '01111', '00000', '11111']
```

## Intervalos de ejecución

Los resultados de `Sampler` en un QPU incluyen información de tiempos: los
intervalos de ejecución. Están en la metadata del `Executor`, como
`chunk_timing`: una lista de intervalos que envuelve `ChunkTiming`. Cada
intervalo tiene un inicio, un fin y sus partes; de cada parte, el índice del PUB
y cuántos elementos se ejecutaron ahí.

```python no-run
from qiskit_ibm_runtime.results import ChunkTiming

chunks = job.result().metadata["executor"].chunk_timing
timing = ChunkTiming(chunks)
print(len(timing), timing.start, timing.stop, timing.duration)
for part in timing[0].parts:
    print(part.idx_item, part.size)
timing.draw()
```

`timing.draw()` dibuja los intervalos en una gráfica. Pueden solaparse: no
porque el QPU haga dos cosas a la vez, sino por procesamiento clásico
concurrente. En el modo local la lista está vacía; en un trabajo real trae los
tiempos del QPU.

## Los disparos

### Antes de ejecutar, apuesta

Un `Sampler` con `default_shots = 500` en las opciones, pero `shots=128` en la
llamada a `run`. ¿Cuántos disparos recibe cada PUB?

<details>
<summary>Resultado</summary>

128, en los dos. El argumento de `run` tiene prioridad sobre las opciones.

</details>

```python
sampler.options.default_shots = 500
result = sampler.run([isa, isa], shots=128).result()
print([pub.data.meas.num_shots for pub in result])
```

```text
[128, 128]
```

La precedencia es como la de la precisión en `Estimator`:

| Prioridad | Dónde                                                      |
| --------- | ---------------------------------------------------------- |
| 1         | dentro del PUB                                             |
| 2         | `run(..., shots=)`                                         |
| 3         | twirling: `num_randomizations` × `shots_per_randomization` |
| 4         | `options.default_shots`                                    |

Desde la 0.50, todos los PUBs de un mismo trabajo deben tener el mismo número de
disparos. Si mezclas, por ejemplo 64 y 128 en la misma llamada, el trabajo falla
con «All pubs must have the same number of shots»: un trabajo por cada número.

## Las opciones de Sampler

Son parecidas a las de `Estimator`, pero sin `resilience_level`: en `Sampler`
activas o desactivas cada técnica por separado.

| Opción                 | Valores                                               |
| ---------------------- | ----------------------------------------------------- |
| `dynamical_decoupling` | `enable` · `sequence_type`: XX, XpXm, XY4             |
| `twirling`             | `enable_gates` · `enable_measure` (falso por defecto) |
| `execution.meas_type`  | `classified` · `kerneled` · `avg_kerneled`            |
| `max_execution_time`   | 1 – 10 800 s                                          |

`meas_type` cambia lo que devuelve la medición: `classified` da bits; las otras
dos dan los datos analógicos de la medición. Dos incompatibilidades propias: el
desacoplamiento dinámico no se combina con twirling de puertas, y el twirling de
mediciones no funciona con la instrucción `store`.

**Piensa.** ¿Qué hace `sampler.options.resilience_level = 1`?

<details>
<summary>Respuesta</summary>

Falla: `Sampler` no tiene `resilience_level`. Esa opción es de `Estimator`; en
`Sampler` cada técnica se configura aparte.

</details>

## Los patrones habituales

Un circuito, varios, uno parametrizado con varios juegos de valores, y dos
trabajos dentro de un lote, que se cierra solo al salir del `with`:

```python
job = sampler.run([isa])  # uno
job = sampler.run([isa, isa])  # varios

from qiskit_ibm_runtime import Batch

with Batch(backend=backend) as batch:  # lote
    sampler = Sampler(mode=batch)
    job = sampler.run([isa])
    otro_job = sampler.run([isa])
```

## Tu turno

Tres ejercicios con el procesador falso: medir qué fracción de un GHZ de cinco
qubits sale con algún bit cambiado, corregir el envío de dos PUBs con distinto
número de disparos y escribir la función que calcula esa fracción para ver cómo
crece con el tamaño del GHZ.

```sh
rising pull qiskit/6.13
cd 6.13-ghz5-ruido
rising watch
```

Los otros dos son `qiskit/6.14` y `qiskit/6.15`.

## Para pensar

- Un conteo con ruido también es un resultado. ¿Qué fracción de disparos
  defectuosos aceptarías en tu proyecto, y cómo la medirías?
- En un lote, todos los PUBs de un trabajo comparten disparos. ¿Por qué crees
  que el servicio exige esa regla?

## Resumen

- `Sampler(mode=…)` y PUB `(circuito con mediciones, parámetros, disparos)`.
- Devuelve un `BitArray` por registro; `get_counts()` y `get_bitstrings()` leen
  el registro `meas`.
- `chunk_timing` en la metadata trae los intervalos de ejecución del QPU.
- Disparos: PUB > `run()` > twirling > `default_shots`; en la 0.50 todos los
  PUBs de un trabajo llevan el mismo número.
- Sin `resilience_level`: cada técnica (DD, twirling, `meas_type`) se activa por
  separado.

Para seguir por tu cuenta:

- Ejecuta el GHZ de 5 qubits, activa
  `sampler.options.twirling.enable_measure = True` y compara la fracción de
  ruido.
- Guías originales:
  [get-started-with-sampler](https://quantum.cloud.ibm.com/docs/en/guides/get-started-with-sampler),
  [sampler-input-output](https://quantum.cloud.ibm.com/docs/en/guides/sampler-input-output),
  [sampler-options](https://quantum.cloud.ibm.com/docs/en/guides/sampler-options)
  y
  [sampler-examples](https://quantum.cloud.ibm.com/docs/en/guides/sampler-examples).
