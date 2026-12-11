# Addons de Qiskit

Los addons son paquetes de Qiskit que resuelven una etapa del patrón: mapear el
problema, optimizar el circuito, aprender y gestionar el ruido o posprocesar.
Corren en tu computadora o como pasos de un programa de Serverless. Aquí vas a
generar un Hamiltoniano con `qiskit-addon-utils` y a acortar un circuito de
Trotter con `qiskit-addon-obp`.

Necesitas recordar `SparsePauliOp`, los valores esperados y la transpilación por
niveles.

## El mapa de los addons

Se agrupan en seis categorías:

| Categoría                  | Addon               | Qué hace                                                  |
| -------------------------- | ------------------- | --------------------------------------------------------- |
| Mapear problemas           | Optimization mapper | problemas de optimización → Hamiltonianos Ising           |
|                            | Qiskit Fermions     | sistemas fermiónicos → operadores y circuitos de qubits   |
|                            | AQC-Tensor          | compilación aproximada → circuitos cortos y fieles        |
|                            | MPF                 | reduce el error de Trotter combinando ejecuciones         |
| Optimizar circuitos        | OBP                 | mueve puertas del final del circuito al observable        |
|                            | Circuit cutting     | parte un circuito en trozos y recombina resultados        |
| Aprender modelos de ruido  | Noise learning      | experimentos de caracterización y su análisis             |
|                            | Shaded lightcones   | quita del modelo el ruido que apenas afecta al observable |
| Ruido en valores esperados | PNA                 | absorción de ruido propagado, de la unidad de ruido       |
|                            | Qiskit Mitigation   | tus propios flujos de mitigación con Samplomatic          |
| Ruido en el muestreo       | SQD                 | recupera configuraciones desde los bits muestreados       |
|                            | M3                  | mitigación de lectura en un subespacio reducido           |
| Herramientas de apoyo      | Pauli propagation   | aproxima la evolución de operadores, base de PNA y SLC    |
|                            | qiskit-addon-utils  | genera problemas, corta circuitos en capas                |

Los nombres son paquetes `qiskit-addon-*` que se instalan por separado.

## Generar el problema con addon-utils

`qiskit-addon-utils` trae utilidades que las demás librerías usan. Dos de ellas
generan un Hamiltoniano XYZ sobre un mapa de acoplamiento y su circuito de
evolución temporal. Aquí, el modelo de Ising con campo transversal en una cadena
de seis espines, y su evolución con la fórmula de Lie-Trotter en dos pasos:

```python
from qiskit.transpiler import CouplingMap
from qiskit.synthesis import LieTrotter
from qiskit_addon_utils.problem_generators import (
    generate_xyz_hamiltonian,
    generate_time_evolution_circuit,
)

coupling_map = CouplingMap.from_line(6, bidirectional=False)
H = generate_xyz_hamiltonian(
    coupling_map, coupling_constants=(0.0, 0.0, 1.0), ext_magnetic_field=(0.4, 0.0, 0.0)
)
print(H.num_qubits, len(H))

circuit = generate_time_evolution_circuit(H, synthesis=LieTrotter(reps=2), time=0.2)
print(circuit.decompose().count_ops())
```

```text
6 11
OrderedDict({'cx': 20, 'r': 12, 'rz': 10})
```

Once términos: cinco interacciones $ZZ$ entre vecinos y seis campos $X$, uno por
espin. El circuito de dos pasos ya suma 20 `cx`.

## Retropropagar el observable

Un circuito de evolución largo no cabe en el QPU, pero para medir un valor
esperado no hace falta ejecutarlo entero. La retropropagación de observables
(OBP) corta el circuito en capas y absorbe las últimas en el observable: el
circuito se acorta y el observable crece en términos de Pauli, mientras el valor
esperado se conserva.

`qiskit-addon-utils` corta el circuito en capas con `slice_by_gate_types` y
`qiskit-addon-obp` las absorbe con `backpropagate`, que devuelve el observable
nuevo, las capas que no pudo absorber y metadatos. `combine_slices` recompone el
circuito corto.

### Antes de absorber, apuesta

La cadena de seis espines con cuatro pasos tiene doce capas. El observable de
magnetización $M = (1/n)\sum_i Z_i$ tiene 6 términos. Si absorbes las cuatro
últimas capas en el observable, ¿cuántos términos tendrá: menos de 10, unos 60 o
unos 700?

<details>
<summary>Resultado</summary>

Unos 60 (64 exactos). Cada capa absorbida multiplica los términos: absorberlas
todas llegaría a 774. El deslizador de abajo muestra la compensación completa.

</details>

```python
from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp, Statevector
from qiskit_addon_utils.slicing import combine_slices, slice_by_gate_types
from qiskit_addon_obp import backpropagate

n = 6
circuito = QuantumCircuit(n)
for _ in range(4):
    for a in range(0, n - 1, 2):
        circuito.rzz(0.4, a, a + 1)
    for a in range(1, n - 1, 2):
        circuito.rzz(0.4, a, a + 1)
    for a in range(n):
        circuito.rx(0.2, a)

M = SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n)
capas = slice_by_gate_types(circuito)
obs, resto, meta = backpropagate(M, capas[-4:])
corto = combine_slices(capas[:-4] + list(resto), include_barriers=False)

valor = lambda c, o: Statevector(c).expectation_value(o).real
print("términos:", len(M), "->", len(obs))
print("profundidad:", circuito.depth(), "->", corto.depth())
print(f"valor: {valor(circuito, M):.4f} {valor(corto, obs):.4f}")
```

```text
términos: 6 -> 64
profundidad: 12 -> 8
valor: 0.8249 0.8249
```

Cuatro capas menos de circuito a cambio de medir 64 términos en vez de 6. La
compensación siempre es la misma: profundidad de circuito por tamaño del
observable. El deslizador muestra cuánto crece el observable al absorber cada
capa de esta cadena.

```figure
46-addons
```

Cuando medir el observable se vuelve caro, `backpropagate` acepta un
`operator_budget` que detiene la absorción al llegar a un tope de términos: el
resto de las capas se queda en el circuito.

```python
from qiskit_addon_obp.utils.simplify import OperatorBudget

obs, resto, meta = backpropagate(M, capas, operator_budget=OperatorBudget(max_paulis=100))
print("términos:", len(obs), "| capas sin absorber:", len(resto))
```

```text
términos: 86 | capas sin absorber: 7
```

**Piensa.** Tu circuito de evolución temporal es demasiado profundo para el QPU
y solo necesitas un valor esperado de un observable. ¿Qué addon lo acorta?

<details>
<summary>Respuesta</summary>

OBP: traslada las últimas capas del circuito al observable, sin tocar el valor
esperado. Circuit cutting partiría el circuito, pero sirve cuando no cabe en el
ancho, no solo en la profundidad.

</details>

## Tu turno

Tres ejercicios con OBP en local: absorber capas y medir el efecto, fijar un
presupuesto de términos con `OperatorBudget` y buscar el mayor número de capas
que cabe en un límite.

```sh
rising pull qiskit/7.4
cd 7.4-retropropaga-observable
rising watch
```

Los otros dos son `qiskit/7.5` y `qiskit/7.6`.

## Para pensar

- OBP mueve el costo del circuito al observable. ¿Cuándo dejaría de compensar
  absorber más capas?
- Tu observable tiene un solo término $Z$ en un qubit. ¿Crees que OBP crecería
  igual de rápido que con la magnetización media? ¿Por qué?

## Resumen

- Para mapear: Optimization mapper, Qiskit Fermions, AQC-Tensor, MPF.
- Para optimizar: OBP y el corte de circuitos.
- Para el ruido: noise learning, PNA, Qiskit Mitigation, SQD, M3.
- De apoyo: `qiskit-addon-utils` y Pauli propagation.
- `backpropagate` mueve las capas finales al observable: menos profundidad, más
  términos, mismo valor.
- `OperatorBudget(max_paulis=...)` pone un tope al observable; el resto de capas
  queda en el circuito.

Para seguir por tu cuenta:

- Absorbe las capas de un circuito de Trotter de ocho pasos y mide cuántos
  términos tiene el observable en cada paso.
- Recorre los tutoriales de
  [SQD](https://quantum.cloud.ibm.com/docs/en/addons/qiskit-addon-sqd) para una
  molécula pequeña.
- Guía original: [addons](https://quantum.cloud.ibm.com/docs/en/guides/addons).
