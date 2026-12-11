# Estimator en hardware

`Estimator` calcula valores esperados de observables. Vas a ver sus entradas y
salidas completas, cómo combina observables y parámetros, cómo estima el error y
qué opciones controlan la precisión y la resiliencia.

Necesitas haber ejecutado el `Estimator` una vez, como en la lección del Hola
mundo.

## Los cuatro pasos

1. Elegir el procesador con el servicio. Para puertas fraccionales, pide el
   backend con `use_fractional_gates=True`.
2. Crear circuito y observables, y transpilarlos a circuito ISA.
3. Crear el `Estimator` con un modo: `backend` para un trabajo suelto, `batch`
   para un lote, `session` para una ventana dedicada.
4. Llamar a `run` con los PUBs.

```python no-run
backend = service.least_busy(operational=True, simulator=False, min_num_qubits=127)

isa_circuit = pm.run(circuit)
isa_observable = observable.apply_layout(isa_circuit.layout)

estimator = Estimator(mode=backend)  # o mode=batch / mode=session
job = estimator.run([(isa_circuit, isa_observable, param_values)])
```

## El barrido de un solo PUB

Un PUB es `(circuito, observables, parámetros, precisión)`. Si el circuito trae
mediciones, se ignoran. Los observables del mismo PUB que conmutan qubit a qubit
se agrupan y se miden juntos; en PUBs distintos, no.

El ejemplo de la guía: un circuito con dos parámetros, un barrido de juegos de
valores y una lista de observables.

```python
import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit import Parameter
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

backend = FakeManilaV2()
theta, phi = Parameter("θ"), Parameter("φ")
circuit = QuantumCircuit(2)
circuit.ry(theta, 0)
circuit.ry(phi, 1)
circuit.cx(0, 1)

params = np.vstack([np.linspace(-np.pi, np.pi, 20), np.linspace(-4 * np.pi, 4 * np.pi, 20)]).T
observables = [
    [SparsePauliOp(["XX", "IY"], [0.5, 0.5])],
    [SparsePauliOp("XX")],
    [SparsePauliOp("IY")],
]
```

`params` tiene forma `(20, 2)`: veinte juegos de dos valores. `observables`
tiene forma `(3, 1)`: tres filas de un observable cada una (la primera fila es
un solo `SparsePauliOp` con dos términos, que suma con sus coeficientes).

```python
pm = generate_preset_pass_manager(backend=backend, optimization_level=1, seed_transpiler=42)
isa = pm.run(circuit)
mapped = [[op.apply_layout(isa.layout) for op in fila] for fila in observables]
estimator = Estimator(mode=backend)
estimator.options.simulator.seed_simulator = 11
job = estimator.run([(isa, mapped, params)])
```

### Antes de leer el resultado, apuesta

Los parámetros tienen forma `(20, 2)` y los observables `(3, 1)`. ¿Qué forma
tendrá `data.evs`?

<details>
<summary>Resultado</summary>

`(3, 20)`. Los observables y el barrido se alinean por la derecha y se combinan
por broadcasting: tres filas, una por observable, y veinte columnas, una por
juego de parámetros.

</details>

```python
res = job.result()
print(res[0].data.evs.shape)
```

```text
(3, 20)
```

Sesenta valores esperados en una sola llamada.

## Las salidas

Cada PUB da un `PubResult` con `data` y `metadata`. En `data` están `evs`, los
valores esperados; `stds`, sus desviaciones; y `ensemble_standard_error`. Según
la mitigación puede haber más campos.

```python
print(list(res[0].data.keys()))
print(res.metadata["shots"], res.metadata["target_precision"])
```

```text
['evs', 'stds', 'ensemble_standard_error']
4096 None
```

La metadata del `PrimitiveResult` recoge las opciones usadas y los disparos
decididos: como no fijamos nada, la precisión por defecto convirtió
`default_precision` en 4096 disparos, y `target_precision` queda en `None`.

## Cómo calcula el error

Además del valor medio, `Estimator` estima su error. Sin extrapolación a ruido
cero, cada disparo es una estimación puntual y `stds` es su desviación estándar
entre la raíz del número de disparos:

$$ \text{stds} = \frac{\sigma_{\mathcal{O}}}{\sqrt{N_{\text{disparos}}}}
\qquad
\text{ensemble\_standard\_error} = \frac{\sigma_{\text{twirls}}}{\sqrt{N_{\text{twirls}}}}$$

Con twirling de puertas, las estimaciones se agrupan por aleatorización y el
segundo número divide la desviación entre grupos por la raíz del número de
twirls. Sin twirling, los dos coinciden. Con ZNE, el error que se reporta es
la incertidumbre del ajuste evaluado en ruido cero; si el ajuste es malo,
puede ser enorme.

## ¿Cuántos disparos?

La precisión se puede indicar en varios sitios, y gana el primero de esta
lista:

| Prioridad | Dónde |
| --- | --- |
| 1 | precisión dentro del PUB |
| 2 | `run(..., precision=)` |
| 3 | twirling: `num_randomizations` × `shots_per_randomization` |
| 4 | `options.default_shots` |
| 5 | `options.default_precision` ($0{,}015625 = 1/\sqrt{4096}$) |

Si pides una precisión que necesita más disparos de los que permite la
configuración de twirling, el trabajo falla. Y desde la 0.50, todos los PUBs
de un mismo trabajo deben tener la misma precisión; si mezclas, da error.
Más precisión es más tiempo de QPU.

**Piensa.** Con `default_precision = 0.05` en las opciones, ¿qué precisión usa
`estimator.run([(qc1, obs1), (qc2, obs2)], precision=0.02)`?

<details>
<summary>Respuesta</summary>

0,02, para los dos PUBs. El argumento de `run` tiene prioridad sobre las
opciones, y la regla de la 0.50 exige que ambos coincidan.

</details>

## Las opciones de Estimator

| Opción | Valores |
| --- | --- |
| `resilience_level` | 0 · **1** · 2 |
| `dynamical_decoupling` | `enable` · `sequence_type`: XX, XpXm, XY4 |
| `twirling` | `enable_gates` · `enable_measure` · `num_randomizations` · `strategy` |
| `resilience` | `measure_mitigation` · `zne_mitigation` (`noise_factors`, `extrapolator`) · `pec_mitigation` |
| `execution` · `environment` | `init_qubits`, `rep_delay` · `log_level`, `job_tags` |
| `max_execution_time` | 1 – 10 800 s |

`resilience_level` 0 desactiva toda mitigación y supresión: útil si
investigas tus propias técnicas. 1 es el valor por defecto.

## Técnicas incompatibles

| Técnica | Incompatible con |
| --- | --- |
| Desacoplamiento dinámico | puertas fraccionales · stretch |
| Twirling | entrelazadores no Clifford · medición solo al final |
| PEA | fraccionales · ZNE por plegado · PEC |
| PEC | fraccionales · ZNE por plegado · PEA |

**Piensa.** Estás probando tu propia técnica de mitigación y quieres los datos
sin ninguna corrección de IBM. ¿Qué opción cambias?

<details>
<summary>Respuesta</summary>

`resilience_level = 0`. Es el nivel que desactiva la mitigación y la
supresión, para medir el circuito tal cual.

</details>

## Ejemplo: la desigualdad CHSH

Un circuito de Bell con una rotación `ry(θ)` extra, veintiún valores de θ
entre 0 y 2π y cuatro observables: `ZZ`, `ZX`, `XZ` y `XX`. Las formas `(4,
1)` y `(21, 1)` dan 84 valores esperados en un solo trabajo.

```python
theta = Parameter("θ")
chsh = QuantumCircuit(2)
chsh.h(0)
chsh.cx(0, 1)
chsh.ry(theta, 0)
phases = [[ph] for ph in np.linspace(0, 2 * np.pi, 21)]
ops = np.fromiter([SparsePauliOp(p) for p in ["ZZ", "ZX", "XZ", "XX"]], dtype=object).reshape(
    (4, 1)
)
chsh_isa = pm.run(chsh)
isa_ops = [[op.apply_layout(chsh_isa.layout)] for op in ops.flat]
estimator = Estimator(mode=backend, options={"default_shots": int(1e4)})
estimator.options.simulator.seed_simulator = 9
chsh_evs = estimator.run([(chsh_isa, isa_ops, phases)]).result()[0].data.evs
S = chsh_evs[0] - chsh_evs[1] + chsh_evs[2] + chsh_evs[3]
print(chsh_evs.shape, round(float(np.max(np.abs(S))), 2))
```

```text
(4, 21) 2.75
```

Las cuatro curvas oscilan entre −1 y 1, desfasadas. Combinadas en $S =
\langle ZZ \rangle - \langle ZX \rangle + \langle XZ \rangle + \langle XX
\rangle$, el máximo de $|S|$ pasa de 2: la cota que ninguna teoría de
variables ocultas puede superar. Es la violación de la desigualdad de Bell,
medida incluso con el ruido del backend simulado.

## Muévelo

El deslizador recorre θ. La curva es $S(\theta) = 2\cos\theta - 2\sin\theta$;
a trazos, la cota clásica $|S| = 2$.

```figure
36-estimator
```

Cerca de $\theta = 3\pi/4$ el valor cae por debajo de $-2$: ahí vive la
violación.

## Tu turno

Tres ejercicios con un procesador falso de cinco qubits: reproducir el
barrido de valores esperados, bajar el error estándar de $\langle ZZ \rangle$
cambiando una sola línea y escribir la función que combina los cuatro
observables del CHSH en $S$.

```sh
rising pull qiskit/6.10
cd 6.10-barrido
rising watch
```

Los otros dos son `qiskit/6.11` y `qiskit/6.12`.

## Para pensar

- Cada centésima de precisión se paga con tiempo de procesador. ¿Cómo decides
  cuánta precisión merece tu experimento?
- El error de un valor esperado no es solo estadístico: con ZNE puede venir
  del ajuste. ¿Qué mirarías antes de confiar en un resultado mitigado?

## Resumen

- `Estimator(mode=backend | batch | session)` y PUB `(circuito, observables,
  parámetros, precisión)`.
- `data` trae `evs`, `stds` y `ensemble_standard_error`; la metadata recoge
  las opciones usadas.
- Observables y parámetros se combinan por broadcasting dentro de cada PUB.
- Precedencia de la precisión: PUB > `run()` > twirling > `default_shots` >
  `default_precision`.
- `resilience_level` 0, 1 (por defecto) o 2; algunas técnicas son
  incompatibles entre sí.

Para seguir por tu cuenta:

- Ejecuta el ejemplo CHSH en local y grafica las cuatro curvas y $|S|$.
- Guías originales: [get-started-with-estimator](https://quantum.cloud.ibm.com/docs/en/guides/get-started-with-estimator),
  [estimator-input-output](https://quantum.cloud.ibm.com/docs/en/guides/estimator-input-output),
  [estimator-options](https://quantum.cloud.ibm.com/docs/en/guides/estimator-options)
  y [estimator-examples](https://quantum.cloud.ibm.com/docs/en/guides/estimator-examples).
$$
