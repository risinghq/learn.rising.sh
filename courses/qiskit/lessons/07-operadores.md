# Tres clases de operadores

En Qiskit los operadores viven en el módulo `quantum_info`. Aquí conoces las
tres clases principales y cómo combinarlas.

Necesitas la lección anterior, donde usaste `SparsePauliOp` para un observable.

`SparsePauliOp` representa un operador como combinación lineal de cadenas de
Pauli: es la clase que más usarás para observables. `Pauli` representa una sola
cadena, con una fase. `Operator` guarda la matriz completa, densa: muy general,
pero su memoria crece exponencialmente con los qubits.

## SparsePauliOp

La forma más flexible de crear un `SparsePauliOp` es `from_sparse_list`. Recibe
tripletas: la cadena de Pauli, los índices de los qubits donde actúa y el
coeficiente.

```python
from qiskit.quantum_info import SparsePauliOp

op1 = SparsePauliOp.from_sparse_list([("ZX", [1, 4], 1.0), ("YY", [0, 3], -1 + 1j)], num_qubits=5)
print(op1)
```

```text
SparsePauliOp(['XIIZI', 'IYIIY'],
              coeffs=[ 1.+0.j, -1.+1.j])
```

Aquí `ZX` actúa sobre los qubits 1 y 4 con coeficiente 1, y `YY` sobre los
qubits 0 y 3 con coeficiente $-1 + i$. En la salida cada cadena tiene cinco
letras, con el qubit 0 a la derecha: la `Z` quedó en el qubit 1 y la `X` en
el 4.

Los `SparsePauliOp` se suman, se multiplican por escalares, se componen y se
combinan en producto tensorial:

```python
op2 = SparsePauliOp.from_sparse_list(
    [("XXZ", [0, 1, 4], 1 + 2j), ("ZZ", [1, 2], -1 + 1j)], num_qubits=5
)

print(op1 + op2)
print((2 * op1).coeffs)
print(op1 @ op2)
print(op1.tensor(op2).num_qubits)
```

```text
SparsePauliOp(['XIIZI', 'IYIIY', 'ZIIXX', 'IIZZI'],
              coeffs=[ 1.+0.j, -1.+1.j,  1.+2.j, -1.+1.j])
[ 2.+0.j -2.+2.j]
SparsePauliOp(['YIIYX', 'XIZII', 'ZYIXZ', 'IYZZY'],
              coeffs=[ 1.+2.j, -1.+1.j, -1.+3.j,  0.-2.j])
10
```

La suma junta los términos. El escalar multiplica los coeficientes. La arroba es
el producto de operadores, que multiplica cada par de cadenas con el álgebra de
Pauli. Y `tensor` forma el producto tensorial: el resultado vive en diez qubits.

## Pauli

`Pauli` representa una sola cadena, con una fase que puede ser $1$, $i$, $-1$ o
$-i$. Se escribe como texto, con un prefijo opcional para la fase:

```python
from qiskit.quantum_info import Pauli

p = Pauli("iXX")
print(p.phase)
print(Pauli("XY").commutes(Pauli("YX")))
print(Pauli("XI").anticommutes(Pauli("ZI")))
```

```text
3
True
True
```

Internamente la fase se guarda como un entero, la potencia de $-i$: para `iXX`
vale 3 porque $(-i)^3 = i$. `Pauli` también tiene métodos útiles: el adjunto, si
conmuta o anticonmuta con otra cadena, el producto con otra y su matriz.

## Operator

`Operator` guarda la matriz completa. Se crea desde un arreglo de NumPy, desde
un `Pauli`, desde una puerta o desde un circuito completo:

```python
import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import Operator

bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
U = Operator(bell)
print(U.input_dims(), U.output_dims())
```

```text
(2, 2) (2, 2)
```

`Operator` de un circuito calcula su matriz unitaria sin necesidad de un
simulador, pero falla si hay mediciones, resets u operaciones condicionales.

Además guarda las dimensiones de los subsistemas: una matriz de $2^N \times 2^M$
se interpreta como un operador de $M$ qubits de entrada y $N$ de salida. Si la
dimensión no es potencia de dos, como 6, se toma como un solo subsistema, aunque
puedes indicarla por partes, por ejemplo un qubit y un qutrit con
`input_dims=[2, 3]`.

## Combinar operadores

Los `Operator` se combinan de varias formas, y el orden importa:

- `A.tensor(B)` es $A \otimes B$: `B` queda en el subsistema 0 y `A` en el 1.
- `A.expand(B)` es $B \otimes A$: lo mismo al revés.
- `A.compose(B)` es la multiplicación de matrices, con `B` aplicado después de
  `A`: el producto $B \cdot A$. Con `front=True` se invierte.
- Con `qargs` compones un operador pequeño sobre algunos qubits de uno grande.

**Calcula.** Si `A` es el operador $Y$ y `B` es $X$, ¿a qué cadena de Pauli
equivale `A.compose(B)`?

<details>
<summary>Respuesta</summary>

`A.compose(B)` es $X \cdot Y = iZ$: la cadena `iZ`. Piensa en un circuito: lo
que se aplica primero queda a la derecha del producto.

</details>

Con `qargs` eliges sobre qué qubits del operador grande actúa el pequeño. El
primer índice recibe el qubit 0 del pequeño, el segundo su qubit 1:

```python
grande = Operator(np.eye(8))
colocado = grande.compose(Operator(Pauli("XZ")), qargs=[2, 1])
print(SparsePauliOp.from_operator(colocado))
```

```text
SparsePauliOp(['ZXI'],
              coeffs=[1.+0.j])
```

En `XZ` la `Z` es el qubit 0 y la `X` el 1, así que con `qargs=[2, 1]` la `Z`
cae en el qubit 2 y la `X` en el 1: la cadena `ZXI`.

Los `Operator` también se suman y se multiplican por escalares. Pero cuidado:
`tensor`, `expand` y `compose` conservan la unitariedad, y las combinaciones
lineales no:

```python
XX = Operator(Pauli("XX"))
YY = Operator(Pauli("YY"))
ZZ = Operator(Pauli("ZZ"))
op = 0.5 * (XX + YY - 3 * ZZ)
print(op.is_unitary())
```

```text
False
```

Los operadores unitarios se insertan en un circuito con `append`, como una
`UnitaryGate`. Un `Pauli` también se puede añadir directamente, y se convierte
en puertas de Pauli.

## Comparar operadores

Dos `Operator` se comparan con `==`, que revisa cada elemento de la matriz.

### Antes de comparar, apuesta

Multiplicar una puerta por $e^{i/2}$ solo le añade una fase global: físicamente
es la misma operación. ¿Qué responde el `==`?

<details>
<summary>Resultado</summary>

Falso. Dos unitarias que solo difieren en una fase global no son iguales para
`==`, aunque sean la misma operación. Si apostaste por verdadero, pensaste como
físico; el `==` piensa como matemático.

</details>

```python
from qiskit.circuit.library import XGate
from qiskit.quantum_info import process_fidelity

print(Operator(Pauli("X")) == Operator(XGate()))
print(Operator(XGate()) == np.exp(0.5j) * Operator(XGate()))
print(process_fidelity(Operator(XGate()), np.exp(0.5j) * Operator(XGate())))
```

```text
True
False
1.0
```

Para comparar sin la fase está `process_fidelity`, una medida de qué tan
parecidos son dos canales cuánticos. Para unitarias no depende de la fase
global, y aquí da exactamente 1.

## Tu turno

Tres ejercicios sobre operadores: predecir el producto que calcula `compose`,
usar `qargs` para colocar un operador sobre los qubits que elijas, y escribir
una función que construya la cadena de Heisenberg para cualquier número de
espines.

```sh
rising pull qiskit/2.4
cd 2.4-orden-compose
rising watch
```

Los otros dos son `qiskit/2.5` y `qiskit/2.6`.

## Para pensar

- ¿Por qué `Operator` no sirve para un observable de 100 qubits, y
  `SparsePauliOp` sí?
- ¿Por qué `process_fidelity` y no `==` cuando comparas dos circuitos
  transpilados?

## Resumen

- `SparsePauliOp` para observables: sumas de cadenas de Pauli, con
  `from_sparse_list`.
- `Pauli` para una sola cadena con fase.
- `Operator` para matrices densas pequeñas, con `tensor`, `expand`, `compose` y
  sumas.
- Para comparar unitarias sin importar la fase global, `process_fidelity`.

Para seguir por tu cuenta:

- Verifica que `Operator` de un circuito H, CX, H coincide con la matriz que
  calculas a mano.
- Construye `SparsePauliOp(["XX", "YY", "ZZ"])` y comprueba con `.to_matrix()`
  que sus autovalores son $1, 1, 1, -3$.
- Las guías originales de IBM:
  [operators-overview](https://quantum.cloud.ibm.com/docs/en/guides/operators-overview)
  y
  [operator-class](https://quantum.cloud.ibm.com/docs/en/guides/operator-class).
