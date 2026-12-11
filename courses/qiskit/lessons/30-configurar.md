# Configurar el ruido en Estimator y Sampler

Las opciones de las primitivas permiten elegir un intercambio entre costo y
reducción de sesgo. En `Estimator`, `resilience_level` resume un paquete de
técnicas. Estos niveles siguen en beta: el overhead y la calidad varían por
circuito, y no se garantiza que cada técnica se aplique en todos los casos. Un
nivel describe una estrategia, no garantiza una mejora exacta.

Necesitas saber qué corrigen TREX, ZNE y el twirling, de las lecciones
anteriores.

## Los niveles de `resilience_level`

| Nivel | Método                                     |
| ----- | ------------------------------------------ |
| 0     | sin mitigación                             |
| 1     | TREX · mitigación de lectura (por defecto) |
| 2     | TREX + ZNE + twirling de puertas           |

### Antes de leer el nivel, apuesta

Creas un `Estimator` y no tocas ninguna opción. ¿Qué `resilience_level` tendrá?

1. 0: sin mitigación.
2. 1: TREX.
3. 2: TREX + ZNE + twirling.

Las opciones se validan en local, sin cuenta: con un backend falso puedes
leerlas del propio objeto.

```python
from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

backend = FakeManilaV2()
estimator = Estimator(backend)
print(estimator.options.resilience_level)
print("measure_mitigation:", estimator.options.resilience.measure_mitigation)
```

```text
1
measure_mitigation: None
```

<details>
<summary>Resultado</summary>

Era la opción 2: el nivel 1 es el valor por defecto. Un `Estimator` sin opciones
ya mitiga el error de lectura. `measure_mitigation` vale `None`, que significa
"que lo decida el nivel". El nivel 2 suele consumir más muestreo que el 1, y el
nombre _resilience_ no significa que el resultado sea inmune al ruido.

</details>

## Elegir un nivel

El `Estimator` del lado del cliente se importa desde `executor_estimator`, se
conecta al backend y recibe `resilience_level` en sus opciones. Este bloque
necesita credenciales y un backend real para enviar el trabajo:

```python no-run
from qiskit_ibm_runtime import QiskitRuntimeService
from qiskit_ibm_runtime.executor_estimator import Estimator

backend = QiskitRuntimeService().least_busy(operational=True, simulator=False)
estimator = Estimator(backend, options={"resilience_level": 2})
job = estimator.run(pubs)
result = job.result()
```

## Ajustes individuales

Puedes activar una opción específica sin depender solo del nivel: TREX se
configura con `measure_mitigation` y ZNE con `zne_mitigation`. Las opciones que
escribes se agregan al paquete base del nivel y pueden reemplazar sus valores.

```python
estimator = Estimator(backend)
estimator.options.resilience.measure_mitigation = True
estimator.options.resilience.zne_mitigation = True
estimator.options.resilience.zne.noise_factors = (1, 3, 5)
print(estimator.options.resilience.zne.noise_factors)
```

```text
(1.0, 3.0, 5.0)
```

No todas las combinaciones son compatibles con todos los circuitos: la tabla de
compatibilidad es parte de la configuración, no una nota al pie. Las técnicas
disponibles dependen de las puertas y mediciones del circuito.

## Sampler prioriza supresión

`Sampler` devuelve muestras, así que sus opciones de gestión del ruido son
distintas. La documentación presenta desacoplamiento dinámico y twirling de
puertas para `Sampler`; TREX y ZNE se aplican a expectativas de `Estimator`. No
elijas un nivel de `Estimator` para corregir una distribución de `Sampler`.

| `Sampler`                | `Estimator`                                |
| ------------------------ | ------------------------------------------ |
| DD + twirling de puertas | DD + twirling + mitigación de expectativas |

```python
from qiskit_ibm_runtime.executor_sampler import Sampler

sampler = Sampler(backend)
sampler.options.dynamical_decoupling.enable = True
sampler.options.dynamical_decoupling.sequence_type = "XpXm"
sampler.options.twirling.enable_gates = True
print("dd:", sampler.options.dynamical_decoupling.sequence_type)
print("twirling:", sampler.options.twirling.enable_gates)
```

```text
dd: XpXm
twirling: True
```

Las opciones se escriben igual con un backend real o con uno falso; solo el
backend real exige credenciales.

**Piensa.** Quieres reducir el sesgo de lectura de una expectativa $Z$ medida
con `Estimator`. ¿Qué configuración usarías?

<details>
<summary>Respuesta</summary>

`Estimator` con TREX. `Sampler` no usa los niveles de resiliencia de
`Estimator`, y ZNE es una técnica de expectativas, no de `Sampler`.

</details>

**Piensa.** Configuras un nivel base y, además, activas una opción individual.
¿Puede esa opción cambiar el valor base del nivel?

<details>
<summary>Respuesta</summary>

Sí: las opciones explícitas se aplican además de la configuración base del nivel
y pueden reemplazar sus valores, con cualquier nivel compatible.

</details>

## Tu turno

Tres ejercicios: leer lo que trae por defecto un `Estimator` y apostar qué nivel
es, partir del nivel 0 y activar TREX y ZNE a mano, y escribir una función que
prepara cualquiera de las dos primitivas y rechaza TREX o ZNE para el `Sampler`.

```sh
rising pull qiskit/5.19
cd 5.19-opciones-por-defecto
rising watch
```

Los otros dos son `qiskit/5.20` y `qiskit/5.21`.

## Para pensar

- El nivel por defecto ya aplica TREX sin que lo pidas. ¿Qué ventaja y qué
  riesgo tiene que una mitigación esté activada por defecto?
- Para tu cadena de Ising, ¿empezarías con el nivel 1, con el 2 o con opciones
  individuales? ¿Qué medirías para decidir?

## Resumen

- `Estimator` ofrece los niveles 0, 1 y 2; el 1 es el de por defecto y el 2
  añade ZNE y twirling.
- Puedes fijar técnicas individuales, respetando las compatibilidades; las
  opciones explícitas se aplican además del nivel.
- `Sampler` se centra en desacoplamiento dinámico y twirling; no ofrece la
  mitigación de expectativas de `Estimator`.
- Los niveles están en beta: compara calidad, overhead y circuito real.

Para seguir por tu cuenta:

- En un circuito pequeño, prueba primero el nivel 0 y luego TREX; registra la
  expectativa, el número de disparos y el tiempo de ejecución.
- Guías originales:
  [estimator-noise-management](https://quantum.cloud.ibm.com/docs/en/guides/estimator-noise-management),
  [sampler-noise-management](https://quantum.cloud.ibm.com/docs/en/guides/sampler-noise-management).
