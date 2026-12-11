# Simulación exacta en tu computadora

Antes de enviar un programa a un QPU conviene probarlo en un simulador: es
rápido y permite depurar. Las primitivas de referencia, `StatevectorEstimator` y
`StatevectorSampler`, simulan el estado exacto en tu máquina, sin cuenta ni
clave.

Necesitas las dos lecciones anteriores: las primitivas y los PUBs.

## El límite exponencial

Simular cuesta exponencialmente en el número de qubits: un vector de estado de
$n$ qubits guarda $2^n$ amplitudes complejas. Con 4 GB de memoria llegas a unos
27 qubits, y más allá de unos 50 no hay simulación general posible.

Más memoria no da resultados más exactos: solo permite más qubits o más rapidez.

```figure
14-simular-exacto
```

Para circuitos grandes hay dos salidas: probar versiones más pequeñas, o
modificarlos para que sean simulables. La próxima lección enseña la segunda con
los circuitos de Clifford.

| Herramienta                                   | Para                                   |
| --------------------------------------------- | -------------------------------------- |
| `StatevectorEstimator` y `StatevectorSampler` | circuitos pequeños, exacto             |
| Qiskit Aer                                    | circuitos más grandes, con ruido, GPU  |
| simulador de estabilizadores                  | circuitos de Clifford, miles de qubits |

## StatevectorEstimator

El circuito tiene un parámetro $\theta$ y no lleva mediciones. El observable es
$II + XX - YY + ZZ$. Se evalúa con tres valores de $\theta$: $0$, $\pi/6$ y
$\pi/2$:

```python
import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit import Parameter
from qiskit.quantum_info import SparsePauliOp
from qiskit.primitives import StatevectorEstimator

circuit = QuantumCircuit(2)
circuit.ry(Parameter("theta"), 0)
circuit.h(0)
circuit.cx(0, 1)
observable = SparsePauliOp(["II", "XX", "YY", "ZZ"], coeffs=[1, 1, -1, 1])
parameter_values = [[0], [np.pi / 6], [np.pi / 2]]

estimator = StatevectorEstimator()
result = estimator.run([(circuit, observable, parameter_values)]).result()
print(result[0].data.evs)
print(result[0].metadata)
```

```text
[4.         3.73205081 2.        ]
{'target_precision': 0.0, 'circuit_metadata': {}}
```

Los tres valores esperados salen en `data.evs`. Las primitivas de referencia
aceptan circuitos abstractos: transpilar es opcional, aunque puede ayudar a
optimizar.

**Calcula.** Verifica el primer valor. Con $\theta = 0$ el circuito prepara el
estado de Bell y el observable es $II + XX - YY + ZZ$.

<details>
<summary>Respuesta</summary>

Para el estado de Bell, $\langle XX\rangle = 1$, $\langle YY\rangle = -1$ y
$\langle ZZ\rangle = 1$: $1 + 1 - (-1) + 1 = 4$.

</details>

### Antes de ejecutar, apuesta

Por defecto, el Estimator de referencia hace el cálculo exacto. Un experimento
real usa un número finito de disparos y eso deja un error estadístico. Si
pedimos `precision=0.05` en `run`, ¿cómo serán los tres valores?

1. Idénticos a los exactos: 4, 3,73 y 2.
2. Cerca de los exactos pero distintos: el error será del orden de 0,05.
3. Mucho más lejos cuanto mayor sea $\theta$.
4. Todos cero.

```python
estimator = StatevectorEstimator(seed=1)
noisy = estimator.run([(circuit, observable, parameter_values)], precision=0.05).result()
print(noisy[0].data.evs)
```

```text
[4.01727921 3.77313171 2.01652185]
```

<details>
<summary>Resultado</summary>

Era la opción 2: salen cerca de los exactos, con errores de unas pocas
centésimas. El argumento `precision` introduce el ruido de muestreo que tendría
un experimento real. Se fija en `run`, para todos los PUBs o PUB por PUB.

</details>

## StatevectorSampler

Con `Sampler` el circuito debe incluir mediciones. Puedes enviar varios PUBs a
la vez y cada uno tiene su resultado. `get_bitstrings` devuelve las cadenas en
el orden en que se midieron; `get_counts`, el recuento:

```python
from qiskit.primitives import StatevectorSampler

circuit = QuantumCircuit(2)
circuit.h(0)
circuit.cx(0, 1)
circuit.measure_all()
sampler = StatevectorSampler(seed=5)
result = sampler.run([circuit, circuit]).result()
data = result[1].data
print(len(data.meas.get_bitstrings()), data.meas.get_counts())
sampler.run([circuit, circuit], shots=128)
sampler.run([(circuit, None, 123), (circuit, None, 456)])
```

```text
1024 {'11': 489, '00': 535}
```

Los disparos se fijan con `shots` para todos los PUBs, o por PUB como tercer
elemento de la tupla. El `None` hace de marcador porque no hay parámetros. Sin
indicar nada, salen 1024.

**Piensa.** En `sampler.run([(qc1, None, 100), (qc2, None, 300)], shots=50)`,
¿cuántos disparos recibe `qc2`?

<details>
<summary>Respuesta</summary>

300. Lo que especifica el PUB tiene prioridad sobre el `shots` global.

</details>

## Tu turno

Tres ejercicios: apostar los valores esperados exactos de la lección, ajustar la
precisión para que el error de muestreo sea pequeño pero no cero, y estimar una
probabilidad con varias cantidades de disparos en una sola llamada a `run`.

```sh
rising pull qiskit/3.7
cd 3.7-valores-exactos
rising watch
```

Los otros dos son `qiskit/3.8` y `qiskit/3.9`.

## Para pensar

- Si la simulación exacta da el valor perfecto, ¿para qué sirve simular con
  ruido de muestreo antes de ir a un QPU?
- Si multiplicas por cuatro los disparos, ¿qué le pasa al error? Apuesta y
  compruébalo con tu función `errores_por_disparos`.

## Resumen

- La simulación clásica tiene un límite exponencial: 4 GB de memoria llegan a
  unos 27 qubits.
- `StatevectorEstimator` calcula valores exactos; `precision=` añade ruido de
  muestreo.
- `StatevectorSampler` muestrea con disparos globales o por PUB:
  `(circuito, None, 123)`.
- Las primitivas de referencia aceptan circuitos abstractos: transpilar es
  opcional.

Para seguir por tu cuenta:

- Barre `theta` de 0 a $2\pi$ con 50 valores en un solo PUB y dibuja $\langle
  O\rangle$.
- Compara el tiempo de `StatevectorSampler` para un GHZ de 10, 15 y 20 qubits.
- Guías originales:
  [simulate-with-qiskit-sdk-primitives](https://quantum.cloud.ibm.com/docs/en/guides/simulate-with-qiskit-sdk-primitives),
  [debugging-tools](https://quantum.cloud.ibm.com/docs/en/guides/debugging-tools).
