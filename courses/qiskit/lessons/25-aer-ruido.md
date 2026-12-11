# Qiskit Aer y modelos de ruido

Una simulación exacta no refleja lo que verás en un procesador real: el hardware
tiene ruido. Qiskit Aer permite simular con un modelo de ruido y además es más
rápido que las primitivas de referencia.

Necesitas las lecciones de simulación de la unidad anterior: las primitivas, los
PUBs y `StatevectorEstimator`.

## Exacto con Aer

Las primitivas de Aer implementan la misma interfaz que las de referencia:
`EstimatorV2` y `SamplerV2` reciben PUBs y devuelven los mismos resultados. No
tienen las opciones del servicio de IBM, como `resilience_level`.

El ejemplo: un `efficient_su2` de ocho qubits, con todos los ángulos en 0,1, y
el observable $Z$ en todos los qubits. El circuito se transpila para el
simulador.

```python
from qiskit.circuit.library import efficient_su2
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer import AerSimulator
from qiskit_aer.primitives import EstimatorV2 as Estimator

n_qubits = 8
circuit = efficient_su2(n_qubits)
observable = SparsePauliOp("Z" * n_qubits)
params = [0.1] * circuit.num_parameters
isa_circuit = generate_preset_pass_manager(3, AerSimulator()).run(circuit)
pub = (isa_circuit, observable, params)
exact_value = float(Estimator().run([pub]).result()[0].data.evs)
print(exact_value)
```

```text
0.8870140234256602
```

El valor exacto es 0,887.

### Antes de añadir ruido, apuesta

Ahora un modelo de ruido sencillo: un error despolarizante del 2 % en cada CX.
En la práctica, las puertas de dos qubits son la fuente de error dominante. Este
circuito transpilado tiene 21 CX. El valor exacto era 0,887. ¿Qué valor
devolverá el Estimator con ruido?

1. 0,887: un 2 % por puerta no se nota.
2. Entre 0,70 y 0,75.
3. Entre 0,50 y 0,60.
4. Cerca de 0.

```python
from qiskit_aer.noise import NoiseModel, depolarizing_error

noise_model = NoiseModel()
noise_model.add_all_qubit_quantum_error(depolarizing_error(0.02, 2), ["cx"])
noisy_estimator = Estimator(options=dict(backend_options=dict(noise_model=noise_model)))
print(round(float(noisy_estimator.run([pub]).result()[0].data.evs), 4))
```

```text
0.7247
```

<details>
<summary>Resultado</summary>

Era la opción 2: sale 0,7247, lejos del valor exacto. Un 2 % por puerta parece
poco, pero se acumula en 21 puertas. El modelo se pasa a las primitivas de Aer
por `backend_options`.

</details>

## Una estimación rápida

¿Por qué tanto? El canal despolarizante con probabilidad $p$ deja el estado
intacto con probabilidad $1 - p$ y con probabilidad $p$ lo reemplaza por el
estado completamente mezclado:

$$\mathcal{E}(\rho) = (1-p)\,\rho + p\,\frac{\mathbb{1}}{2^n}$$

Tras $m$ aplicaciones, la probabilidad de que el estado sobreviva es
aproximadamente $(1-p)^m$:

$$P_{\text{sobrevive}} \approx (1-p)^m = 0{,}98^{21} \approx 0{,}65$$

Es una cota pesimista del daño: el valor esperado real salió 0,72 porque parte
del estado mezclado también contribuye al observable.

**Calcula.** Un circuito tiene 50 CX, cada una con un error despolarizante del 1
%. ¿Qué probabilidad aproximada de supervivencia esperas?

<details>
<summary>Respuesta</summary>

$0{,}99^{50} \approx 0{,}605$. Con 100 CX bajaría a $\approx 0{,}37$.

</details>

## El módulo `noise` de Aer

Para modelos a medida, `qiskit_aer.noise` tiene tres clases:

- `NoiseModel` guarda el modelo completo.
- `QuantumError` describe errores de canal cuántico, que se aplican después de
  puertas o resets, o antes de mediciones.
- `ReadoutError` describe errores clásicos de lectura: la probabilidad de
  registrar un valor dado el verdadero, $P(\text{registrado} \mid
  \text{verdadero})$.

El atajo: `NoiseModel.from_backend(...)` construye un modelo aproximado con los
datos de calibración de un dispositivo.

```python
from qiskit_ibm_runtime.fake_provider import FakeSherbrooke

thermal_model = NoiseModel.from_backend(FakeSherbrooke())
```

Hay funciones para los errores más comunes:

| Función                                                                             | Parámetros                                     |
| ----------------------------------------------------------------------------------- | ---------------------------------------------- |
| `kraus_error` · `mixed_unitary_error` · `coherent_unitary_error`                    | matrices de Kraus / unitarias y probabilidades |
| `pauli_error` · `depolarizing_error`                                                | $[(P, p)]$ · $p$                               |
| `reset_error`                                                                       | $p_0$, $p_1$                                   |
| `thermal_relaxation_error`                                                          | $T_1$, $T_2$, tiempo, $p_1$                    |
| `amplitude_damping_error` · `phase_damping_error` · `phase_amplitude_damping_error` | $\lambda$, $\gamma$, $p_1$                     |

## Combinar errores

Los errores se combinan con `compose`, `tensor` y `expand`, como los operadores.
Un ejemplo: un error de inversión de bit del 5 %, $X$ con probabilidad 0,05, y
uno de fase, $Z$ con la misma probabilidad. Compuestos, dan cuatro
posibilidades: nada con 90,25 %, $X$ o $Z$ solos con 4,75 % cada uno, y ambos
con 0,25 %.

```python
from qiskit_aer.noise import pauli_error, ReadoutError

bit_flip = pauli_error([("X", 0.05), ("I", 0.95)])
phase_flip = pauli_error([("Z", 0.05), ("I", 0.95)])
print(bit_flip.compose(phase_flip).probabilities)
print(ReadoutError([[0.95, 0.05], [0.1, 0.9]]))
```

```text
[np.float64(0.0025000000000000005), np.float64(0.0475), np.float64(0.0475), np.float64(0.9025)]
ReadoutError on 1 qubits. Assignment probabilities:
 P(j|0) =  [0.95 0.05]
 P(j|1) =  [0.1 0.9]
```

Un `QuantumError` se convierte a canales de Qiskit, como `Kraus` o `SuperOp`, y
de vuelta. Un `ReadoutError` se da como una matriz de probabilidades de
asignación: aquí, un 5 % de leer 1 cuando era 0, y un 10 % de leer 0 en el caso
contrario. Ojo: la fila $i$ reparte lo que se registra cuando el valor verdadero
es $i$.

## Añadir errores al modelo

Al añadir un error hay que decir a qué instrucciones y a qué qubits afecta.
`add_all_qubit_quantum_error` lo aplica a esa instrucción en cualquier qubit;
`add_quantum_error`, solo en los qubits indicados. Para puertas de dos qubits el
orden importa: `[0, 1]` no es `[1, 0]`.

Después, `AerSimulator(noise_model=...)` crea un simulador con ese ruido y con
las puertas base del modelo. Hay que transpilar para él.

```python
from qiskit import QuantumCircuit

noise_bit_flip = NoiseModel()
e1 = pauli_error([("X", 0.05), ("I", 0.95)])
noise_bit_flip.add_all_qubit_quantum_error(pauli_error([("X", 0.03), ("I", 0.97)]), "reset")
noise_bit_flip.add_all_qubit_quantum_error(pauli_error([("X", 0.1), ("I", 0.9)]), "measure")
noise_bit_flip.add_all_qubit_quantum_error(e1, ["u1", "u2", "u3"])
noise_bit_flip.add_all_qubit_quantum_error(e1.tensor(e1), ["cx"])

ghz = QuantumCircuit(4)
ghz.h(0)
for q in range(3):
    ghz.cx(q, q + 1)
ghz.measure_all()
sim = AerSimulator(noise_model=noise_bit_flip, seed_simulator=3)
counts = sim.run(generate_preset_pass_manager(3, backend=sim).run(ghz)).result().get_counts()
print(counts["0000"] + counts["1111"])
```

```text
481
```

Sin ruido, los 1024 disparos saldrían en `0000` o `1111`; con este modelo,
solo 481.

**Piensa.** Añades `depolarizing_error(0.01, 2)` a `"cx"` con
`add_quantum_error(..., [0, 1])`. ¿Afecta a una CX con control 1 y objetivo 0?

<details>
<summary>Respuesta</summary>

No: el orden de los qubits importa. `[0, 1]` y `[1, 0]` son entradas distintas.
Para cubrir todos los casos usa `add_all_qubit_quantum_error` o añade ambas.

</details>

## Relajación térmica

Un modelo más realista se basa en la relajación térmica. Cada qubit tiene dos
constantes de tiempo: $T_1$, de relajación, y $T_2$, de desfase, con la
condición $T_2 \le 2\,T_1$.

El error de cada instrucción depende de su duración: una puerta virtual como
`u1` no cuesta nada; medir, que dura un microsegundo, cuesta mucho más. Para una
puerta de dos qubits se combina el error de cada qubit con `expand` y se añade
con `add_quantum_error`, par por par.

```python
import numpy as np
from qiskit_aer.noise import thermal_relaxation_error

T1s = np.array([50e3, 80e3, 120e3, 60e3])
T2s = np.array([40e3, 90e3, 100e3, 70e3])
noise_thermal = NoiseModel()

errors_measure = [thermal_relaxation_error(t1, t2, 1000) for t1, t2 in zip(T1s, T2s)]
errors_cx = [
    [
        thermal_relaxation_error(t1a, t2a, 300).expand(thermal_relaxation_error(t1b, t2b, 300))
        for t1a, t2a in zip(T1s, T2s)
    ]
    for t1b, t2b in zip(T1s, T2s)
]
for j in range(4):
    noise_thermal.add_quantum_error(errors_measure[j], "measure", [j])
    for k in range(4):
        noise_thermal.add_quantum_error(errors_cx[j][k], "cx", [j, k])

sim_t = AerSimulator(noise_model=noise_thermal, seed_simulator=3)
counts_t = sim_t.run(generate_preset_pass_manager(3, backend=sim_t).run(ghz)).result().get_counts()
print(counts_t["0000"] + counts_t["1111"])
```

```text
981
```

Con estos tiempos el daño es menor: 981 disparos correctos de 1024, contra los
481 del modelo de inversión de bit. Cada modelo cuenta una historia distinta del
mismo circuito.

## Tu turno

Tres ejercicios: apostar qué fracción de los disparos de un GHZ de 6 qubits
sigue siendo correcta bajo ruido despolarizante, buscar la probabilidad de error
que deja cerca de la mitad de los disparos correctos, y escribir la función que
construye un error de lectura asimétrico.

```sh
rising pull qiskit/5.1
cd 5.1-ideal-vs-ruidoso
rising watch
```

Los otros dos son `qiskit/5.2` y `qiskit/5.3`.

## Para pensar

- En el ejercicio de la probabilidad a la mitad, la estimación $(1-p)^m$ salió
  más pesimista que la simulación. ¿Por qué crees que subestima la fracción de
  disparos correctos?
- En tu proyecto Ising, cada paso de Trotter añade CX. ¿Cómo esperas que cambie
  la curva de magnetización ruidosa a medida que avanza el tiempo simulado?

## Resumen

- Las primitivas de Aer comparten la interfaz de las de referencia y aceptan un
  modelo de ruido en `backend_options`.
- Con error despolarizante, $(1-p)^m$ estima la supervivencia del estado.
- `NoiseModel`, `QuantumError` (`pauli_error`, `depolarizing_error`,
  `thermal_relaxation_error`, ...) y `ReadoutError` construyen modelos a medida.
- `add_all_qubit_quantum_error` registra un error en todos los qubits;
  `add_quantum_error`, en unos dados; `NoiseModel.from_backend` copia la
  calibración de un dispositivo.

Para seguir por tu cuenta:

- Varía la probabilidad despolarizante de 0 a 5 % y grafica el valor esperado
  ruidoso frente a $(1-p)^{21}$ por el valor exacto.
- Construye el modelo térmico completo de la guía original y compara sus conteos
  del GHZ con los del modelo de inversión de bit.
- Guías originales:
  [simulate-with-qiskit-aer](https://quantum.cloud.ibm.com/docs/en/guides/simulate-with-qiskit-aer),
  [build-noise-models](https://quantum.cloud.ibm.com/docs/en/guides/build-noise-models).
