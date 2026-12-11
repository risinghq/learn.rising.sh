# Escribir pases propios: el DAG

Dentro del transpilador, los circuitos no son listas de puertas: son grafos
dirigidos acíclicos, DAG. Conocer esa representación te permite escribir tus
propios pases.

Necesitas la lección anterior: `PassManager` y los pases de
`qiskit.transpiler.passes`.

## Circuitos como grafos

Hay tres clases de nodos: de entrada, uno por qubit y bit clásico; de operación,
uno por instrucción; y de salida. Cada arista indica un flujo de datos, una
dependencia: esta operación necesita el resultado de aquella.

La ventaja frente a una lista es que el DAG muestra directamente qué operaciones
dependen de cuáles, y cuáles se pueden reordenar o ejecutar en paralelo.

## Operaciones con el DAG

`circuit_to_dag` convierte un circuito en DAG. `op_nodes` devuelve los nodos de
operación; cada uno tiene su operación, sus qubits y sus bits.
`apply_operation_back` añade una operación al final; `apply_operation_front`, al
principio. `substitute_node_with_dag` reemplaza un nodo por un DAG pequeño,
conservando las conexiones. Y `dag_to_circuit` convierte de vuelta.

Así trabaja todo el transpilador: circuito a DAG, transformaciones, DAG a
circuito.

```python
from qiskit import QuantumRegister, ClassicalRegister, QuantumCircuit
from qiskit.converters import circuit_to_dag, dag_to_circuit
from qiskit.circuit.library import HGate, CCXGate

q = QuantumRegister(3, "q")
c = ClassicalRegister(3, "c")
circ = QuantumCircuit(q, c)
circ.h(q[0])
circ.cx(q[0], q[1])
circ.measure(q[0], c[0])
with circ.if_test((c, 2)):
    circ.rz(0.5, q[1])

dag = circuit_to_dag(circ)
print([node.name for node in dag.op_nodes()])
dag.apply_operation_back(HGate(), qargs=[q[0]])
dag.apply_operation_front(CCXGate(), qargs=[q[0], q[1], q[2]])
print(dag_to_circuit(dag).count_ops())
```

```text
['h', 'cx', 'measure', 'if_else']
OrderedDict({'h': 2, 'ccx': 1, 'cx': 1, 'measure': 1, 'if_else': 1})
```

## Dos tipos de pases

Los pases son de dos tipos, y en ambos lo que implementas es el método `run`,
que recibe el DAG:

- `AnalysisPass`: lee el DAG y escribe lo que averigua en el `property_set`, un
  diccionario compartido. No puede modificar el DAG.
- `TransformationPass`: modifica el DAG y puede leer el `property_set`, pero no
  escribir en él.

## Un pase de twirling de Pauli

Primer pase propio: twirling de Pauli, una técnica que aleatoriza cómo los
qubits sufren el ruido de las puertas de dos qubits, las más ruidosas.

La idea: rodeamos cada puerta con dos Paulis elegidos para que el efecto total
sea el mismo: Pauli a la izquierda, puerta, Pauli a la derecha. Los pares
válidos se encuentran probando todas las combinaciones de Paulis de dos qubits.
En `run` recorremos los nodos, construimos un DAG pequeño con el Pauli, la
puerta y el otro Pauli, y sustituimos el nodo original por ese mini DAG:

```python
import numpy as np
from qiskit.dagcircuit import DAGCircuit
from qiskit.circuit.library import CXGate, ECRGate
from qiskit.transpiler import PassManager
from qiskit.transpiler.basepasses import TransformationPass
from qiskit.quantum_info import Operator, pauli_basis


class PauliTwirl(TransformationPass):
    def __init__(self, gates_to_twirl=None):
        super().__init__()
        self.gates_to_twirl = gates_to_twirl or [CXGate(), ECRGate()]
        self.twirl_set = {}
        for gate in self.gates_to_twirl:
            self.twirl_set[gate.name] = [
                (left, right)
                for left in pauli_basis(2)
                for right in pauli_basis(2)
                if (Operator(left) @ Operator(gate)).equiv(Operator(gate) @ right)
            ]

    def run(self, dag):
        classes = tuple(g.base_class for g in self.gates_to_twirl)
        for node in dag.op_nodes():
            if not isinstance(node.op, classes):
                continue
            left, right = self.twirl_set[node.op.name][np.random.randint(16)]
            mini_dag = DAGCircuit()
            reg = QuantumRegister(2)
            mini_dag.add_qreg(reg)
            mini_dag.apply_operation_back(left.to_instruction(), [reg[0], reg[1]])
            mini_dag.apply_operation_back(node.op, [reg[0], reg[1]])
            mini_dag.apply_operation_back(right.to_instruction(), [reg[0], reg[1]])
            dag.substitute_node_with_dag(node, mini_dag)
        return dag
```

## Probar el pase

Lo ponemos en un `PassManager` y generamos 50 circuitos, cada uno con Paulis
aleatorios distintos. Cada puerta de dos qubits queda entre dos Paulis, y la
comprobación clave: todos los circuitos implementan exactamente el mismo
operador que el original.

```python
qc = QuantumCircuit(3)
qc.cx(0, 1)
qc.ecr(1, 2)
qc.ecr(1, 0)
qc.cx(2, 1)
pm = PassManager([PauliTwirl()])
twirled = [pm.run(qc) for _ in range(50)]
print(all(Operator(t).equiv(qc) for t in twirled))
```

```text
True
```

**Calcula.** La condición de validez es $P_L \cdot \mathrm{CX} = \mathrm{CX}
\cdot P_R$. Hay 16 Paulis de dos qubits para $P_L$. ¿Cuántos pares $(P_L, P_R)$
válidos tiene la CX?

<details>
<summary>Respuesta</summary>

16. Para cada $P_L$ hay exactamente un $P_R = \mathrm{CX}^\dagger P_L
    \mathrm{CX}$, que es otro Pauli porque la CX es una puerta de Clifford.

</details>

## Un mapeador básico

Segundo ejemplo: un pase de routing muy simple, `BasicSwap`. Recorre el DAG capa
por capa; en cada capa, las operaciones actúan sobre qubits distintos. Para cada
puerta de dos qubits mira si sus qubits físicos están a distancia uno en el mapa
de acoplamiento; si no, busca el camino más corto e inserta SWAP a lo largo de
él, actualizando el layout.

### Antes de ejecutar, apuesta

Tenemos una línea de 7 qubits y un circuito con una `cx` entre los qubits 0 y 4,
y otra entre el 6 y el 1. ¿Cuántos `swap` inserta en total?

<details>
<summary>Resultado</summary>

8. La primera `cx` necesita 3, porque entre el 0 y el 4 hay cuatro saltos; la
   segunda necesita 5, porque el primer grupo de SWAP ya movió los estados.

</details>

```python
from qiskit.transpiler import Layout, CouplingMap
from qiskit.circuit.library import SwapGate


class BasicSwap(TransformationPass):
    def __init__(self, coupling_map):
        super().__init__()
        self.coupling_map = coupling_map

    def run(self, dag):
        new_dag = dag.copy_empty_like()
        layout = Layout.generate_trivial_layout(*dag.qregs.values())
        for layer in dag.serial_layers():
            subdag = layer["graph"]
            for gate in subdag.two_qubit_ops():
                p0, p1 = layout[gate.qargs[0]], layout[gate.qargs[1]]
                if self.coupling_map.distance(p0, p1) != 1:
                    path = self.coupling_map.shortest_undirected_path(p0, p1)
                    for i in range(len(path) - 2):
                        new_dag.apply_operation_back(
                            SwapGate(), [layout[path[i]], layout[path[i + 1]]]
                        )
                        layout.swap(path[i], path[i + 1])
            new_dag.compose(subdag, qubits=layout.reorder_bits(new_dag.qubits))
        return new_dag


circ = QuantumCircuit(7)
circ.h(0)
circ.cx(0, 4)
circ.cx(6, 1)
out = PassManager([BasicSwap(CouplingMap.from_line(7))]).run(circ)
print(out.count_ops()["swap"])
```

```text
8
```

## Tu turno

Tres ejercicios: la función que convierte un circuito en DAG, añade puertas al
principio y al final, y vuelve al circuito; un pase de transformación que
sustituye cada `swap` por tres `cx`; y un pase de análisis que cuenta las
puertas de dos qubits y las guarda en el `property_set`.

```sh
rising pull qiskit/4.16
cd 4.16-dag-operaciones
rising watch
```

Los otros dos son `qiskit/4.17` y `qiskit/4.18`.

## Para pensar

- Qiskit separa los pases de análisis de los de transformación. ¿Qué problemas
  te evita esa separación al encadenar muchos pases?
- En tu cadena Ising, cada `rzz` cuesta dos `cz`. ¿Qué pase escribirías, de
  análisis o de transformación, para ahorrar alguna?

## Resumen

- El transpilador trabaja sobre un DAG: nodos de entrada, de operación y de
  salida.
- Los pases de análisis escriben en el `property_set`; los de transformación
  cambian el DAG.
- Las operaciones básicas son `op_nodes`, `apply_operation_back` y `_front`,
  `substitute_node_with_dag` y `dag_to_circuit`.
- Con eso escribimos un pase de twirling y un mapeador con SWAP.

Para seguir por tu cuenta:

- Dibuja el DAG del circuito de la lección con `dag_drawer(dag)` (requiere
  Graphviz).
- Escribe un `AnalysisPass` que cuente las puertas de dos qubits y lo guarde en
  `self.property_set["n2q"]`.
- Guías originales:
  [custom transpiler pass](https://quantum.cloud.ibm.com/docs/en/guides/custom-transpiler-pass)
  ·
  [DAG representation](https://quantum.cloud.ibm.com/docs/en/guides/DAG-representation).
