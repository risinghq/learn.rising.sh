# Depurar trabajos con NEAT

Antes de enviar un trabajo grande, conviene revisar si el circuito y sus
opciones tienen sentido. NEAT, el Analizador de Ruido para Estimator, ayuda a
explorar cómo puede afectar el ruido a las expectativas que quieres medir. Usa
simulación clásica sobre circuitos equivalentes de tipo Clifford, mucho más
barato que probar cada alternativa en el QPU. Es una herramienta de análisis y
comparación: sus resultados no son una promesa de lo que devolverá el
dispositivo real.

Necesitas la lección de pruebas en local con backends falsos.

## Cliffordizar sin vaciar el circuito

Un circuito con rotaciones arbitrarias de un qubit suele ser difícil de simular.
NEAT reemplaza las puertas de un qubit que no son Clifford por aproximaciones
Clifford, y mantiene las puertas de dos qubits, el número de qubits y la
profundidad.

Así conserva una estructura parecida para estudiar cómo crecen los errores, pero
ya no es exactamente el circuito original: esa aproximación es parte del
análisis.

## El circuito se analiza como PUB

El análisis recibe PUBs, con circuitos ISA y observables ya mapeados al layout:

1. Transpila el circuito al backend objetivo y adapta el observable con el
   layout que produjo el transpilador.
2. Crea `Neat` con el backend y convierte los PUBs a Clifford con `to_clifford`.
3. `ideal_sim` da una referencia sin ruido y `noisy_sim` la simulación con el
   modelo de ruido del backend, o con uno que tú suministres.

### Antes de analizar, apuesta

Un circuito espejo de seis qubits: rotaciones aleatorias y capas de CNOT,
seguidas de su inverso. Sin ruido, cada valor esperado de $Z$ vale $1$
exactamente. Lo analizaremos de una a seis capas, en el backend falso
Sherbrooke. NEAT da una cifra: la diferencia absoluta media entre el resultado
ideal y el ruidoso, en porcentaje. ¿Cuánto valdrá con seis capas?

1. Menos del 1 %.
2. Alrededor del 5 %.
3. Entre el 15 % y el 20 %.
4. Más del 90 %.

```python
import random
import numpy as np
from qiskit.circuit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.debug_tools import Neat
from qiskit_ibm_runtime.fake_provider import FakeSherbrooke

random.seed(10)


def generate_circuit(n_qubits, n_layers):
    angles = [[random.random() for q in range(n_qubits)] for s in range(n_layers)]
    qc = QuantumCircuit(n_qubits)
    qubits = list(range(n_qubits))
    for layer in range(n_layers):
        for q in qubits:
            qc.rz(angles[layer][q], q)
        for q in qubits[::2] if layer % 2 == 0 else qubits[1 : n_qubits - 1 : 2]:
            qc.cx(q, q + 1)
    for layer in range(n_layers)[::-1]:  # el inverso: circuito espejo
        for q in qubits[::2] if layer % 2 == 0 else qubits[1 : n_qubits - 1 : 2]:
            qc.cx(q, q + 1)
        for q in qubits:
            qc.rz(-angles[layer][q], q)
    return qc


backend = FakeSherbrooke()
pm = generate_preset_pass_manager(backend=backend, optimization_level=0)
isa_qc = pm.run(generate_circuit(6, 3))
obs = ["ZIIIII", "IZIIII", "IIZIII", "IIIZII", "IIIIZI", "IIIIIZ"]
isa_obs = [SparsePauliOp(o).apply_layout(isa_qc.layout) for o in obs]
pubs = [(pm.run(generate_circuit(6, n)), isa_obs) for n in range(1, 7)]

analyzer = Neat(backend)  # sin modelo propio: el del backend
clifford_pubs = analyzer.to_clifford(pubs)
ideal = analyzer.ideal_sim(clifford_pubs, seed_simulator=1)
noisy = analyzer.noisy_sim(clifford_pubs, seed_simulator=1)
for n, (i, r) in enumerate(zip(ideal, noisy), 1):
    print(n, np.round(np.mean(abs(i - r).vals) * 100, 2))
```

```text
1 2.83
2 4.92
3 10.48
4 13.83
5 17.15
6 17.19
```

<details>
<summary>Resultado</summary>

Era la opción 3: la diferencia media crece con la profundidad, de un 2,8 % con
una capa a un 17,2 % con seis. Fijamos la semilla del simulador, así que los
números se repiten; sin ella cambiarían un poco en cada ejecución, porque la
simulación ruidosa toma muestras.

</details>

## Cómo interpretar la diferencia

Compara el valor ideal con el ruidoso y repite el análisis con distintas
profundidades. Si la diferencia crece con las capas, el circuito es más sensible
al modelo de ruido. También puedes cambiar el modelo: `analyzer.noise_model`
acepta uno propio de Aer, por ejemplo, un 2 % de despolarización en cada puerta
de dos qubits.

Ese indicador sirve para comparar circuitos, modificar niveles de resiliencia o
escoger factores de ruido. La simulación de Aer no representa todos los
fenómenos físicos del QPU y puede subestimar el ruido real. NEAT evita gastar
tiempo de QPU en algunas pruebas exploratorias; el resultado final todavía
requiere ejecutar y medir tu circuito real.

## Reglas prácticas

La guía da unas reglas aproximadas según la diferencia media absoluta entre los
resultados ideal y ruidoso:

| Diferencia media | Sugerencia                           |
| ---------------- | ------------------------------------ |
| > 90 %           | la mitigación probablemente no ayude |
| < 90 %           | PEA probablemente mejore             |
| < 80 %           | también ZNE con plegado de puertas   |

NEAT sirve además para comparar estrategias: la guía prueba cinco juegos de
factores de ruido para PEA, y el que da menor diferencia, en ese caso
`[1, 1.5, 2]`, sugiere qué opción usar en el experimento real.

**Piensa.** NEAT prepara una versión simulable del circuito. ¿Qué preserva al
convertirlo?

<details>
<summary>Respuesta</summary>

Las puertas de dos qubits, el ancho y la profundidad. Algunas puertas de un
qubit se reemplazan, y el resultado del QPU no se predice: es una aproximación
para analizar.

</details>

**Piensa.** El modelo de ruido de Aer da una diferencia pequeña entre ideal y
ruidoso. ¿Qué conclusión es válida?

<details>
<summary>Respuesta</summary>

Que el modelo sugiere poca desviación y sirve para comparar opciones. El QPU
puede tener ruido que el modelo no incluye, y la simulación solo considera los
errores modelados.

</details>

## Tu turno

Tres ejercicios con un backend falso de cinco qubits y un circuito espejo de
cuatro: analizar una, dos y tres capas para ver cómo crece la diferencia,
sustituir el modelo de ruido del backend por uno propio, y escribir las reglas
de la guía como una función que sugiere técnicas según la diferencia media.

```sh
rising pull qiskit/5.28
cd 5.28-capas-y-ruido
rising watch
```

Los otros dos son `qiskit/5.29` y `qiskit/5.30`.

## Tu proyecto: hito VI

Cierras la unidad de ruido con el hito seis de tu proyecto Ising:

$$M_z = \tfrac{1}{N} \sum_i \langle Z_i \rangle$$

| Método      | Qué corrige                    |
| ----------- | ------------------------------ |
| Sin mitigar | nada: el número a batir        |
| TREX        | sesgo de lectura               |
| ZNE         | sesgo total, por extrapolación |

Primero recalculas la magnetización exacta y la de Trotter, y mides cuánto sesga
el ruido sin mitigar. Después aplicas TREX a mano, dividiendo por una
calibración con el circuito vacío. Por último extrapolas con ZNE, plegando el
circuito, y comparas los tres con el valor exacto.

Todo corre por defecto en un simulador con el ruido de un backend falso; un
interruptor te deja usar un QPU real si tienes tu cuenta. Con el simulador, ZNE
queda más cerca del exacto que TREX, y TREX más cerca que no mitigar. La
mitigación apunta al valor de Trotter sin ruido: la diferencia restante es error
de Trotter, y ninguna técnica de esta unidad la toca.

Los ejercicios `qiskit/5.31`, `qiskit/5.32` y `qiskit/5.33` escriben la
magnetización medida, la corrección TREX y el plegado con extrapolación de ZNE.

## Para pensar

- NEAT trabaja con una versión Clifford de tu circuito. ¿Qué puede esconder esa
  aproximación sobre el ruido de tu cadena de Ising?
- En el hito seis, ¿qué parte del error que queda atribuyes al ruido y cuál a
  Trotter? ¿Cómo lo separarías con una medición?

## Resumen

- NEAT analiza PUBs de `Estimator` con simulaciones ideales y ruidosas, para
  explorar el impacto del ruido antes de gastar tiempo de QPU.
- Cliffordiza puertas de un qubit y conserva la estructura y profundidad del
  circuito.
- La comparación ayuda a escoger opciones: niveles de resiliencia o factores de
  ruido.
- El modelo de Aer es una aproximación: valida el resultado con el hardware
  real.

Para seguir por tu cuenta:

- Repite el análisis con una y tres capas de entrelazamiento y compara la
  diferencia ideal-ruidosa sin asumir que predice el QPU.
- Guía original:
  [debug-qiskit-runtime-jobs](https://quantum.cloud.ibm.com/docs/en/guides/debug-qiskit-runtime-jobs).
