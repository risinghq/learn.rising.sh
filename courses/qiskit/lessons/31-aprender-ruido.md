# Aprender el ruido

Para usar PEA o PEC no basta con saber que existe ruido: hace falta estimar cómo
afecta a las puertas del circuito. `NoiseLearner` ejecuta experimentos de
caracterización y ajusta un modelo de ruido Pauli-Lindblad para las capas
relevantes. Aprender el modelo no corrige el resultado por sí solo: es una
medición auxiliar que otra técnica usa después.

Necesitas saber qué son una capa y un canal de ruido, de las lecciones
anteriores.

## Un canal para cada capa

El modelo Pauli-Lindblad describe errores con generadores de Pauli y sus tasas:

$$\Lambda(\rho) = \exp\!\left(\sum_j r_j\,(P_j\,\rho\,P_j - \rho)\right)$$

| Símbolo   | Significado                   |
| --------- | ----------------------------- |
| $P_j$     | generador de Pauli            |
| $r_j$     | tasa aprendida                |
| $\Lambda$ | canal aproximado para la capa |

Se aprende por capas de puertas de dos qubits que el circuito realmente
ejecutará, después de transpilarlo al conjunto de instrucciones del dispositivo.
Una tasa mayor indica que ese término pesa más en el modelo ajustado. Es una
descripción aproximada del ruido en una calibración: no mide cada posible efecto
físico ni permanece fija para siempre.

### Antes de medir la capa, apuesta

¿Cómo se aprende una tasa? Repitiendo la capa y mirando cómo decae un valor
esperado. Aquí la capa son dos CNOT seguidas, que sin ruido serían la identidad,
con un 3 % de error despolarizante en cada una. Partimos de $|00\rangle$ y
medimos $\langle ZZ\rangle$ tras 1, 2, 4 y 8 capas. ¿Cómo baja el valor?

1. Baja la misma cantidad cada capa (una recta).
2. Se multiplica por el mismo factor cada capa (una exponencial).
3. Casi no cambia.
4. Oscila hacia arriba y abajo.

```python
from qiskit import QuantumCircuit
from qiskit.quantum_info import DensityMatrix, SparsePauliOp
from qiskit_aer.noise import depolarizing_error

canal = depolarizing_error(0.03, 2).to_quantumchannel()
cx = QuantumCircuit(2)
cx.cx(0, 1)


def zz_tras(d):
    rho = DensityMatrix.from_label("00")
    for _ in range(2 * d):
        rho = rho.evolve(cx).evolve(canal)
    return float(rho.expectation_value(SparsePauliOp("ZZ")).real)


for d in (1, 2, 4, 8):
    print(d, round(zz_tras(d), 4))
print("cociente 2 capas / 1 capa:", round(zz_tras(2) / zz_tras(1), 4))
```

```text
1 0.9409
2 0.8853
4 0.7837
8 0.6143
cociente 2 capas / 1 capa: 0.9409
```

<details>
<summary>Resultado</summary>

Era la opción 2: el cociente entre capas consecutivas es constante, 0,9409, que
es $(1-0{,}03)^2$: cada capa multiplica el valor por la misma fidelidad de
Pauli. Es una exponencial, $\langle ZZ\rangle(d) = f^d$. Por eso se ajusta una
recta al logaritmo: la pendiente da la fidelidad, y de la fidelidad sale la tasa
del modelo, $f = e^{-2r}$.

</details>

## De `NoiseLearner` a `NoiseLearnerV3`

| Clase            | Entrada                          |
| ---------------- | -------------------------------- |
| `NoiseLearner`   | circuitos o PUBs                 |
| `NoiseLearnerV3` | cajas twirleadas con puertas ISA |

La versión anterior recibe circuitos o PUBs y aplica su propia forma de
encontrar capas. `NoiseLearnerV3` recibe cajas anotadas que ya representan
instrucciones ISA y permite decidir qué capas caracterizar. Con el `Estimator`
del lado del cliente puedes obtener esas capas con `find_unique_layers`; con
`Executor`, se generan cajas con Samplomatic y se buscan instrucciones únicas.

La versión V3 es la opción para el modelo de ejecución dirigida y las primitivas
del lado del cliente; no mezcles los dos formatos de entrada.

## El flujo con `Estimator`

Con el `Estimator` del lado del cliente, primero transpilas y preparas el PUB;
`find_unique_layers` extrae las capas anotadas que hay que aprender.
`NoiseLearnerV3` ejecuta un trabajo separado de aprendizaje, y al recibir los
mapas Pauli-Lindblad los asocias con esas capas en `layer_noise_model`. Luego
ejecutas la mitigación. Este ejemplo envía trabajos a un backend real y requiere
credenciales:

```python no-run
from qiskit_ibm_runtime import NoiseLearnerV3
from qiskit_ibm_runtime.executor_estimator import Estimator

estimator = Estimator(backend)
estimator.options.resilience.pec_mitigation = True
layers = estimator.find_unique_layers(pubs)

learner_job = NoiseLearnerV3(backend).run(layers)
learner_result = learner_job.result()
maps = learner_result.to_pauli_lindblad_maps()
estimator.options.resilience.layer_noise_model = zip(layers, maps)
result = estimator.run(pubs).result()
```

## Qué significa y qué no

El modelo aprende el ruido de las instrucciones y capas que le entregaste. Sirve
para comparar opciones y alimentar una mitigación que usa ese modelo.

No es una copia perfecta del QPU ni una garantía sobre ejecuciones futuras. Si
cambia el backend, el circuito o la calibración, el modelo puede dejar de
describir la situación actual: vuelve a aprender cuando cambie lo que importa.

**Piensa.** Ya transpilaste tu circuito y quieres caracterizar capas para el
`Estimator` del lado del cliente. ¿Qué le pasas a `NoiseLearnerV3.run()`?

<details>
<summary>Respuesta</summary>

Una lista de cajas anotadas con instrucciones ISA: V3 trabaja con instrucciones
`BoxOp` twirleadas y puertas del conjunto de instrucciones del dispositivo. El
circuito abstracto o una cadena de Paulis no son su entrada.

</details>

**Piensa.** ¿El aprendizaje del ruido reduce el error directamente?

<details>
<summary>Respuesta</summary>

No: entrega un modelo para otra técnica. El aprendizaje caracteriza el ruido;
PEA o PEC usan ese modelo para mitigar.

</details>

## Tu turno

Tres ejercicios: construir un modelo Pauli-Lindblad y calcular cuánto cuesta
invertirlo (`modelo.inverse().gamma()`), amplificarlo multiplicando sus tasas
por 3 como hace PEA, y aprender una fidelidad midiendo cómo decae un valor
esperado con la profundidad.

```sh
rising pull qiskit/5.22
cd 5.22-costo-de-invertir
rising watch
```

Los otros dos son `qiskit/5.23` y `qiskit/5.24`.

## Para pensar

- En el ejercicio un solo término reprodujo la fidelidad de $ZZ$. ¿Qué otras
  medidas necesitarías para distinguir los muchos términos del ruido real de una
  capa?
- ¿Cada cuánto crees que habría que volver a aprender el modelo si ejecutas tu
  cadena de Ising durante varios días? ¿Qué lo cambiaría?

## Resumen

- `NoiseLearner` ajusta un modelo Pauli-Lindblad por capas de puertas de dos
  qubits.
- `NoiseLearnerV3` recibe cajas anotadas con puertas ISA y se integra con
  `Executor` y el `Estimator` del lado del cliente.
- En el cliente, el aprendizaje ocurre como un trabajo separado y su resultado
  se asigna a `layer_noise_model`.
- El modelo caracteriza el ruido; PEA o PEC lo usan para mitigar.

Para seguir por tu cuenta:

- Transpila un circuito corto al backend y compara cuántas capas distintas
  encuentra `Estimator.find_unique_layers`.
- Guías originales:
  [noise-learning](https://quantum.cloud.ibm.com/docs/en/guides/noise-learning),
  [migrate-to-noise-learner-v3](https://quantum.cloud.ibm.com/docs/en/guides/migrate-to-noise-learner-v3).
