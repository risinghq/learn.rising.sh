# Circuitos de Clifford: simular cientos de qubits

Hay una clase restringida de circuitos que una computadora clásica simula con
eficiencia: los circuitos de estabilizadores, o de Clifford. Con ellos se llega
a cientos o miles de qubits, muy lejos del límite de unos 50 del vector de
estado.

Necesitas las lecciones anteriores de la unidad y Qiskit Aer, que ya viene con
`rising`.

## Qué es de Clifford

Una definición: los circuitos que solo usan `cx`, `h`, `s` y mediciones. Con `h`
y `s` se construyen las rotaciones de Pauli con ángulos múltiplos de $\pi/2$,
salvo una fase global, así que también cuentan:

$$R_{x,y,z}(\theta), \quad \theta \in \left\{0,\; \tfrac{\pi}{2},\; \pi,\; \tfrac{3\pi}{2}\right\}$$

Son circuitos centrales en la corrección de errores cuánticos.

**Piensa.** Un circuito lleva `h(0)`, `rz(π/4, 0)` y `cx(0, 1)`. ¿Puedes
simularlo con el método `stabilizer`?

<details>
<summary>Respuesta</summary>

No: $\pi/4$ no es múltiplo de $\pi/2$, así que `rz(π/4)`, igual que la puerta
`t`, no es de Clifford y el simulador la rechaza. Para unas pocas `t` existe el
método `extended_stabilizer`, aproximado.

</details>

## Para qué sirven

Supón que ejecutas un circuito de cien qubits en un computador cuántico. ¿Cómo
sabes si se comportó bien? Simularlo por fuerza bruta es imposible. Pero si lo
modificas para que sea de Clifford, sí puedes simularlo y comparar: si el
hardware reproduce bien la versión de Clifford, ganas confianza en el
experimento original.

## Quinientos qubits

Un `efficient_su2` de 500 qubits es imposible de simular en general. Pero tiene
parámetros: si todos los ángulos son múltiplos de $\pi/2$, el circuito es de
Clifford.

### Antes de simular, apuesta

Lo muestreamos 1024 veces con el método `stabilizer` de Aer. Entre esas 1024
cadenas de 500 bits, ¿cuántas serán distintas?

1. Dos: solo `0...0` y `1...1`.
2. Unas pocas docenas.
3. Las 1024: todas distintas.
4. Ninguna: el simulador falla.

```python
import numpy as np
from qiskit.circuit.library import efficient_su2
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer import AerSimulator
from qiskit_aer.primitives import SamplerV2 as Sampler

circuit = efficient_su2(500)
measured = circuit.copy()
measured.measure_all()
rng = np.random.default_rng(1234)
params = rng.choice([0, np.pi / 2, np.pi, 3 * np.pi / 2], size=circuit.num_parameters)

sampler = Sampler(seed=1, options=dict(backend_options=dict(method="stabilizer")))
pm = generate_preset_pass_manager(1, AerSimulator(method="stabilizer"))
counts = sampler.run([(pm.run(measured), params)]).result()[0].data.meas.get_counts()
print(len(counts), len(next(iter(counts))))
```

```text
1024 500
```

<details>
<summary>Resultado</summary>

Era la opción 3: las 1024 cadenas son distintas, cada una de 500 bits, en unos
segundos. Un estado de Clifford puede tener una distribución enorme; no solo dos
cadenas como un GHZ. El vector de estado habría pedido $2^{500}$ amplitudes.

</details>

La primitiva `SamplerV2` de Aer recibe el método por `backend_options`, y el
circuito se transpila para el simulador con `generate_preset_pass_manager`.

## Ruido, solo de Pauli

El simulador de estabilizadores también admite ruido, pero solo canales que son
mezclas de Pauli: el error despolarizante, errores de Pauli, reset y errores de
lectura. Un canal de Kraus como el amortiguamiento de amplitud no se puede
escribir así y Aer lo rechaza con un `AerError`.

Este modelo añade un 2% de error despolarizante a cada `cx` y un 5% de inversión
en cada bit medido. Sobre un GHZ de 20 qubits:

```python
from qiskit import QuantumCircuit
from qiskit_aer.noise import NoiseModel, depolarizing_error, ReadoutError

noise_model = NoiseModel()
noise_model.add_all_qubit_quantum_error(depolarizing_error(0.02, 2), ["cx"])
noise_model.add_all_qubit_readout_error(ReadoutError([[0.95, 0.05], [0.05, 0.95]]))

ghz = QuantumCircuit(20)
ghz.h(0)
for k in range(19):
    ghz.cx(k, k + 1)
ghz.measure_all()
pm = generate_preset_pass_manager(1, AerSimulator(method="stabilizer"))

ideal = Sampler(seed=1, options=dict(backend_options=dict(method="stabilizer")))
print(ideal.run([pm.run(ghz)], shots=1024).result()[0].data.meas.get_counts())

noisy = Sampler(
    seed=1, options=dict(backend_options=dict(method="stabilizer", noise_model=noise_model))
)
counts = noisy.run([pm.run(ghz)], shots=1024).result()[0].data.meas.get_counts()
print(
    len(counts),
    "cadenas distintas; las dos más frecuentes:",
    sorted(counts.items(), key=lambda kv: -kv[1])[:2],
)
```

```text
{'11111111111111111111': 506, '00000000000000000000': 518}
382 cadenas distintas; las dos más frecuentes: [('00000000000000000000', 155), ('11111111111111111111', 132)]
```

Sin ruido salen solo las dos cadenas perfectas. Con ruido aparecen 382
distintas, pero las dos perfectas siguen ganando.

## Estimator de estabilizadores

Con `Estimator` funciona igual. Calculamos el valor esperado de $Z$ en cada uno
de los 500 qubits del circuito anterior. Por la estructura de los estados de
estabilizadores, cada valor esperado de un Pauli vale $-1$, $0$ o $+1$:

$$\langle P\rangle \in \{-1,\, 0,\, +1\}$$

```python
from qiskit.quantum_info import SparsePauliOp
from qiskit_aer.primitives import EstimatorV2 as Estimator

estimator = Estimator(options=dict(backend_options=dict(method="stabilizer")))
pub = (pm.run(circuit), SparsePauliOp("Z" * 500), params)
print(float(estimator.run([pub]).result()[0].data.evs))
```

```text
0.0
```

## Tu turno

Tres ejercicios: simular un GHZ de 100 qubits, imposible con un vector de
estado; corregir un circuito que el simulador rechaza cambiando solo el ángulo
de una rotación; y escribir la función que redondea los ángulos de un circuito a
múltiplos de $\pi/2$ para obtener su versión de Clifford.

```sh
rising pull qiskit/3.10
cd 3.10-ghz-100
rising watch
```

Los otros dos son `qiskit/3.11` y `qiskit/3.12`.

## Para pensar

- ¿Por qué una rotación de $\pi/2$ se puede simular con quinientos qubits y una
  de $\pi/4$ no, con el mismo método?
- Tu QPU reproduce bien la versión de Clifford de un circuito de 100 qubits.
  ¿Qué sabes con eso del circuito original, y qué no?

## Resumen

- Un circuito de Clifford usa `h`, `s`, `cx` y mediciones; también rotaciones
  con ángulos múltiplos de $\pi/2$.
- Se simula eficientemente: cientos o miles de qubits.
- En Aer se pide con `method="stabilizer"` y solo admite ruido de Pauli.
- Sirve para verificar hardware y es central en la corrección de errores.

Para seguir por tu cuenta:

- Simula un GHZ de 1000 qubits con `method="stabilizer"` y verifica que solo
  aparecen `0...0` y `1...1`.
- Añade una puerta `t` al circuito y prueba `method="extended_stabilizer"`.
- Guía original:
  [simulate-stabilizer-circuits](https://quantum.cloud.ibm.com/docs/en/guides/simulate-stabilizer-circuits).
