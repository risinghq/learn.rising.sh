# Las primitivas y sus opciones

IBM ofrece tres primitivas y un sistema de opciones común. Vas a aprender qué
devuelve cada una y las cuatro formas de configurarlas, todo en un procesador
simulado, sin cuenta.

Necesitas haber ejecutado un `Estimator` una vez, como en la lección anterior.

## Tres primitivas

| Primitiva         | Devuelve                 | Errores                              |
| ----------------- | ------------------------ | ------------------------------------ |
| `Estimator`       | valores esperados        | supresión y mitigación incorporadas  |
| `Sampler`         | muestras de bits         | supresión incorporada (DD, twirling) |
| `Executor` (beta) | muestras, arreglos NumPy | tú decides todo: control total       |

`Executor` es de más bajo nivel: muestrea, pero no toma decisiones por ti. A
cambio da control y transparencia totales, y capacidades que `Sampler` no tiene,
como más grupos de twirling o twirling con puertas fraccionales.

## Del lado del cliente

Desde `qiskit-ibm-runtime` 0.50, `Sampler` y `Estimator` son primitivas del lado
del cliente: hacen la mayor parte del pre y posprocesamiento en tu computadora y
delegan la ejecución en `Executor`. Eso da más transparencia, depuración más
rápida y permite probar la mitigación en local. Para usarlas solo cambia la
importación:

```python
# antes (servidor):
# from qiskit_ibm_runtime import Estimator, Sampler
# from qiskit_ibm_runtime.options import EstimatorOptions

# desde 0.50 (cliente):
from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.executor_sampler import Sampler
from qiskit_ibm_runtime.options_models import EstimatorOptions, SamplerOptions
from qiskit_ibm_runtime.fake_provider import FakeManilaV2
```

## Lo que valen las opciones sin fijar

### Antes de tocar nada, apuesta

Vas a crear un `Estimator` local y a imprimir dos opciones: el nivel de
resiliencia y los disparos por defecto. ¿Qué valor crees que tiene cada una?

<details>
<summary>Resultado</summary>

`resilience_level` vale 1 y `default_shots` queda en `None`. No todo lo que no
fijas es `None`: algunas opciones traen ya un valor y otras quedan vacías.

</details>

```python
estimator = Estimator(mode=FakeManilaV2())
print(estimator.options.resilience_level, estimator.options.default_shots)
```

```text
1 None
```

Con los disparos vacíos manda la precisión por defecto:

$$\text{default\_precision} = 0{,}015625 = \frac{1}{\sqrt{4096}}$$

## La estructura de las opciones

Las opciones tienen estructura de árbol. Las más usadas, como
`resilience_level`, están en el primer nivel; las demás se agrupan en
categorías, como `execution` o `dynamical_decoupling`. Se escriben
`options.opción.subopción = valor`. Una opción sin fijar puede valer `None`, y
entonces se usa su valor por defecto, que a veces depende del nivel de
resiliencia.

```python
estimator.options.resilience_level = 2
estimator.options.dynamical_decoupling.enable = True
estimator.options.resilience.zne.noise_factors = [1, 3, 5]
```

## Cuatro formas de fijarlas

Las opciones se pueden dar con una instancia de la clase o con un diccionario,
al crear la primitiva; asignando atributos después; o con `update`, para cambiar
varias de golpe. En los dos primeros casos la primitiva copia las opciones:
cambiar después el original no le afecta. Como `options` es un modelo de
pydantic, `model_dump()` lo convierte en diccionario.

```python
backend = FakeManilaV2()
options = EstimatorOptions()
options.resilience_level = 2
options.resilience.zne_mitigation = True
estimator = Estimator(mode=backend, options=options)  # clase
estimator = Estimator(mode=backend, options={"resilience_level": 2})  # diccionario
estimator.options.default_precision = 0.01  # atributo
estimator.options.update(default_precision=0.02, resilience={"zne_mitigation": True})  # update
print(estimator.options.default_precision, list(estimator.options.model_dump())[:4])
```

```text
0.02 ['default_precision', 'default_shots', 'execution', 'twirling']
```

**Piensa.** Este código cambia `opts` después de crear el `Estimator`. ¿Qué
nivel de resiliencia usa la primitiva?

```python
opts = {"resilience_level": 1}
estimator = Estimator(mode=backend, options=opts)
opts["resilience_level"] = 2
```

<details>
<summary>Respuesta</summary>

1. La primitiva copia el diccionario al crearse: el cambio posterior a `opts` no
   le llega. Para cambiarla haría falta
   `estimator.options.resilience_level = 2`.

</details>

## El modelo de ejecución dirigida

`Sampler` y `Estimator` son ideales para desarrollar algoritmos, pero los
experimentos a gran escala necesitan más control. Para ellos existe el modelo de
ejecución dirigida, en beta, con cuatro pasos:

1. Agrupas instrucciones en cajas y les pones anotaciones, que expresan la
   intención (por ejemplo, twirling) sin generar todavía las variantes del
   circuito. Es el paquete Samplomatic.
2. `build()` produce una plantilla del circuito y un samplex, que describe cómo
   aleatorizar sus parámetros.
3. `Executor` genera y ejecuta las variantes en el servidor.
4. Tú posprocesas: postselección, extrapolación, lo que necesites.

Si hace falta, `NoiseLearnerV3` aprende primero el modelo de ruido de cada capa
(Pauli-Lindblad y TREX).

**Piensa.** Quieres decidir exactamente qué capas del circuito se mitigan y con
qué ruido inyectado. ¿Qué herramienta usas?

<details>
<summary>Respuesta</summary>

El modelo de ejecución dirigida: cajas anotadas con Samplomatic, un samplex y
`Executor`. `Sampler` y `Estimator` eligen la mitigación por ti.

</details>

## Tu turno

Tres ejercicios sobre las opciones: fijar la misma precisión de cuatro formas,
corregir el error típico de cambiar el objeto equivocado y escribir una función
que crea un `Estimator` crudo o protegido.

```sh
rising pull qiskit/6.7
cd 6.7-cuatro-formas
rising watch
```

Los otros dos son `qiskit/6.8` y `qiskit/6.9`.

## Para pensar

- Más control también es más responsabilidad. ¿Qué pierdes al bajar de
  `Estimator` a `Executor`? ¿Qué ganas?
- Una opción sin fijar usa el valor por defecto del servicio. ¿Cuándo es mejor
  dejarla en `None` y cuándo conviene fijarla a mano?

## Resumen

- `Estimator`, `Sampler` y `Executor`, de más alto a más bajo nivel.
- Desde 0.50 corren del lado del cliente: `executor_estimator` y
  `executor_sampler`.
- Las opciones se fijan con clase, diccionario, atributos o `update()`; la
  primitiva copia las que recibe al crearse.
- `None` significa valor por defecto, que a veces depende del nivel de
  resiliencia.
- El modelo de ejecución dirigida da control total sobre la mitigación: cajas
  anotadas, samplex, `Executor` y `NoiseLearnerV3`.

Para seguir por tu cuenta:

- Crea un `Estimator` local, imprime `estimator.options.model_dump()` y busca
  qué opciones siguen en `None`.
- Lee la guía de
  [Samplomatic](https://quantum.cloud.ibm.com/docs/en/addons/samplomatic) para
  conocer los tipos de anotaciones.
- Guías originales:
  [qiskit-runtime-primitives](https://quantum.cloud.ibm.com/docs/en/guides/qiskit-runtime-primitives),
  [runtime-options-overview](https://quantum.cloud.ibm.com/docs/en/guides/runtime-options-overview)
  y
  [directed-execution-model](https://quantum.cloud.ibm.com/docs/en/guides/directed-execution-model).
