# Visualizar circuitos, estados y resultados

Para ver un circuito puedes imprimirlo o dibujarlo; para ver un estado o unos
resultados hay gráficas y funciones de matplotlib. Aquí las recorres y las usas
para mirar tu cadena de espines.

Necesitas las lecciones de esta unidad: Sampler, Estimator y `SparsePauliOp`.

## Dibujar un circuito

`print` y `draw` producen por defecto un dibujo en texto. La diferencia: `print`
imprime y devuelve `None`; `draw` devuelve el dibujo sin imprimir nada. En un
cuaderno parecen iguales porque Jupyter muestra el valor de la última línea.

```python
from qiskit import QuantumCircuit

circuit = QuantumCircuit(3, 3)
circuit.x(1)
circuit.h(range(3))
circuit.cx(0, 1)
circuit.measure(range(3), range(3))
print(circuit)
```

```text
     ┌───┐          ┌─┐
q_0: ┤ H ├───────■──┤M├───
     ├───┤┌───┐┌─┴─┐└╥┘┌─┐
q_1: ┤ X ├┤ H ├┤ X ├─╫─┤M├
     ├───┤└┬─┬┘└───┘ ║ └╥┘
q_2: ┤ H ├─┤M├───────╫──╫─
     └───┘ └╥┘       ║  ║
c: 3/═══════╩════════╩══╩═
            2        0  1
```

Hay otros dos dibujantes: matplotlib, con `output="mpl"`, y LaTeX, que necesita
el paquete qcircuit. Con `filename` guardas el dibujo en un archivo, útil para
circuitos grandes, y `circuit_drawer` hace lo mismo recibiendo el circuito como
argumento.

`draw` tiene muchas opciones; estas son las comunes:

| Opción          | Efecto                                            |
| --------------- | ------------------------------------------------- |
| `output`        | `"text"` por defecto; también `"mpl"` y `"latex"` |
| `filename`      | guarda el dibujo en un archivo                    |
| `reverse_bits`  | invierte el orden de los qubits                   |
| `plot_barriers` | con `False` no dibuja las barreras                |
| `fold`          | ancho máximo antes de partir el dibujo            |
| `style`         | colores y apariencia, solo en matplotlib          |
| `scale`         | tamaño, en matplotlib y LaTeX                     |

Dos se ven ya sobre un circuito con barrera: `reverse_bits` invierte el orden de
los qubits y `plot_barriers=False` oculta las barreras:

```python
con_barrera = QuantumCircuit(3, 3)
con_barrera.x(1)
con_barrera.h(range(3))
con_barrera.cx(0, 1)
con_barrera.barrier()
con_barrera.measure(range(3), range(3))
print(con_barrera.draw("text", reverse_bits=True, plot_barriers=False))
```

```text
     ┌───┐                 ┌─┐
q_2: ┤ H ├─────────────────┤M├
     ├───┤┌───┐┌───┐    ┌─┐└╥┘
q_1: ┤ X ├┤ H ├┤ X ├────┤M├─╫─
     ├───┤└───┘└─┬─┘ ┌─┐└╥┘ ║
q_0: ┤ H ├───────■───┤M├─╫──╫─
     └───┘           └╥┘ ║  ║
c: 3/═════════════════╩══╩══╩═
                      0  1  2
```

El qubit 0 quedó abajo y la barrera desapareció. En texto, `fold` cuenta
caracteres por línea; en matplotlib, capas del circuito.

## Ver el estado

Para aprender o depurar ayuda ver el estado del computador, aunque solo es
posible para sistemas pequeños. Un estado puede ser un vector de estado o una
matriz de densidad, más general, que también describe mezclas.

Tomemos un estado de dos qubits: una Hadamard y una RX controlada de $\pi/2$:

```python
from math import pi

from qiskit.quantum_info import Statevector

qc = QuantumCircuit(2)
qc.h(0)
qc.crx(pi / 2, 0, 1)
psi = Statevector(qc)
print(psi.probabilities().round(4))
```

```text
[0.5  0.25 0.   0.25]
```

El índice es la cadena en binario: la probabilidad de `00` es 0,5. Lo más simple
para ver un estado es `psi.draw("latex")`, que lo dibuja en notación de ket.

Qiskit tiene cinco gráficas de estados:

- `plot_state_city`: la parte real e imaginaria de cada elemento de la matriz de
  densidad, como barras en tres dimensiones.
- `plot_state_hinton`: lo mismo, pero el tamaño de un cuadrado indica la
  magnitud; blanco si es positiva y negro si es negativa.
- `plot_state_paulivec`: los valores esperados de cada cadena de Pauli. Toda
  matriz de densidad es una suma de Paulis con esos pesos.
- `plot_state_qsphere`: la q-esfera que ya conoces de Composer.
- `plot_bloch_multivector`: una esfera de Bloch por qubit, que no puede mostrar
  correlaciones.

La gráfica de Pauli tiene una versión numérica. `SparsePauliOp.from_operator`
aplicado al estado da su matriz de densidad como suma de Paulis, y cada
coeficiente es el valor esperado de esa cadena dividido entre 4:

```python
from qiskit.quantum_info import SparsePauliOp

print(SparsePauliOp.from_operator(psi))
```

```text
SparsePauliOp(['II', 'IX', 'XY', 'YI', 'YX', 'YZ', 'ZI', 'ZX', 'ZZ'],
              coeffs=[ 0.25     +0.j,  0.1767767+0.j, -0.1767767+0.j, -0.125    +0.j,
 -0.1767767+0.j,  0.125    +0.j,  0.125    +0.j,  0.1767767+0.j,
  0.125    +0.j])
```

El coeficiente de `ZZ` es un octavo, así que su valor esperado es un medio.

### Antes de dibujarlo, apuesta

Dibujamos el estado de Bell, el más entrelazado de dos qubits, con
`plot_bloch_multivector`, que muestra una esfera por qubit. ¿Qué esperas ver?

<details>
<summary>Resultado</summary>

Dos esferas con vectores de longitud cero. Cada qubit, mirado por separado, está
completamente indeterminado: sus valores esperados de X, Y y Z valen cero. Toda
la información está en la correlación entre los dos, y la esfera de Bloch no
puede mostrarla. Para eso sirven la ciudad, paulivec o la q-esfera.

</details>

```python
from matplotlib import pyplot as plt
from qiskit.visualization import plot_bloch_multivector

bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
plot_bloch_multivector(Statevector(bell))
plt.show()
```

Como todas estas funciones devuelven una figura de matplotlib, fuera de Jupyter
necesitas `plt.show()` para verla o `savefig` para guardarla.

## Graficar resultados

Para los resultados de Sampler está `plot_histogram`. Sus opciones: `legend`
para nombrar varias ejecuciones en la misma gráfica, `sort` para ordenar
ascendente o descendente, `number_to_keep` para quedarte con los más frecuentes
y juntar el resto, `color`, `bar_labels` para mostrar o no los números y
`figsize` para el tamaño. La usaste en la primera lección.

Para Estimator no hay una función propia: se usa un gráfico de barras de
matplotlib. Aquí se estiman siete observables sobre un estado:

```python
import numpy as np
from matplotlib import pyplot as plt
from qiskit.primitives import StatevectorEstimator

estado = QuantumCircuit(2)
estado.h(0)
estado.crx(1.5, 0, 1)
labels = ["ZZ", "XX", "YZ", "ZY", "XY", "XZ", "ZX"]
obs = np.fromiter([SparsePauliOp(l) for l in labels], dtype=object).reshape(7, 1)
res = StatevectorEstimator().run([(estado, obs)]).result()[0]
figura, ejes = plt.subplots()
ejes.bar(labels, res.data.evs.flatten(), yerr=res.data.stds.flatten())
plt.show()
print(res.data.evs.flatten().round(2))
```

```text
[ 0.46  0.    0.5   0.   -0.68  0.    0.73]
```

El arreglo de observables tiene forma $(7, 1)$ para pedirlos en una sola
llamada. Las barras son los valores esperados, y con `yerr` se añaden las barras
de error, el error estándar que Estimator devuelve en `stds`.

## La línea de tiempo

`timeline.draw` muestra cuándo ocurre cada operación de un circuito ya
transpilado. Sirve para encontrar qubits ociosos, que acumulan errores. Necesita
el `target` del backend, que sabe cuánto dura cada puerta; aquí usamos un
backend genérico de cinco qubits y la hoja de estilo `IQXDebugging`:

```python
from qiskit.providers.fake_provider import GenericBackendV2
from qiskit.transpiler import generate_preset_pass_manager
from qiskit.visualization.timeline import IQXDebugging, draw

qc2 = QuantumCircuit(2)
qc2.h(0)
qc2.cx(0, 1)
backend = GenericBackendV2(5)
pm = generate_preset_pass_manager(backend=backend, optimization_level=1, scheduling_method="alap")
isa_circuit = pm.run(qc2)
draw(isa_circuit, style=IQXDebugging(), target=backend.target)
plt.show()
```

Para circuitos dinámicos en hardware de IBM este dibujo no es exacto; para ellos
hay otra herramienta, que verás en la lección de temporización.

## Tu proyecto: el hito 2

Volvamos a la cadena de espines. En el hito 1 simulaste dos espines y un paso de
tiempo. Ahora tienes todo para generalizarlo: el hamiltoniano de $n$ espines
como `SparsePauliOp`, un circuito de Trotter de varios pasos y la magnetización
como observable.

El hamiltoniano es el del modelo de Ising, con coeficientes $J$ en la
interacción y $h$ en el campo:

$$H = J \sum_{i=0}^{n-2} Z_i Z_{i+1} + h \sum_{i=0}^{n-1} X_i$$

Las tripletas para `from_sparse_list` salen de la fórmula: una
`("ZZ", [i, i + 1], J)` por cada par de vecinos y una `("X", [i], h)` por cada
espín.

El paso de Trotter aplica cada término por separado: una `rzz` entre vecinos y
una `rx` en cada qubit. Ojo con el ángulo: Qiskit gira la mitad del ángulo que
le pasas, así que cada puerta lleva el doble de $J \cdot dt$ o de $h \cdot dt$:

```python
def paso(n, J, h, dt):
    qc = QuantumCircuit(n)
    for i in range(n - 1):
        qc.rzz(2 * J * dt, i, i + 1)
    for i in range(n):
        qc.rx(2 * h * dt, i)
    return qc
```

Y el valor esperado de un observable sobre el estado se pide con
`expectation_value`, que devuelve un número complejo cuya parte real es el
valor:

```python
estado = Statevector(paso(2, 1.0, 0.5, 0.2))
print(estado.expectation_value(SparsePauliOp("ZZ")).real)
```

```text
0.9605304970014428
```

La curva del proyecto junta esos valores esperados: la magnetización $M_Z =
\frac1n \sum_i \langle Z_i \rangle$ tras 0, 1, ..., $K$ pasos desde
$|0\dots0\rangle$. El paso de Trotter no es la evolución exacta: es una
aproximación que mejora cuando $dt$ es pequeño. Mueve el deslizador para ver
cómo la curva de Trotter se separa de la exacta al crecer $dt$:

```figure
10-visualizar
```

## Tu turno

Seis ejercicios: predecir la probabilidad de medir `00` en el estado de la
lección, personalizar un dibujo de texto, graficar con barras los valores
esperados de un Estimator, y las tres partes del hito 2 (el hamiltoniano, el
paso de Trotter y la curva).

```sh
rising pull qiskit/2.13
cd 2.13-probabilidad-00
rising watch
```

Los otros cinco son `qiskit/2.14`, `qiskit/2.15`, `qiskit/2.16`, `qiskit/2.17` y
`qiskit/2.18`.

## Para pensar

- ¿Por qué `plot_bloch_multivector` no sirve para mostrar un estado entrelazado?
  ¿Qué gráfica sí?
- `fold=40` solo cambia el dibujo, nunca el circuito. ¿Qué cambia en texto y qué
  en matplotlib?

## Resumen

- `draw` dibuja circuitos en texto, matplotlib o LaTeX, con muchas opciones.
- Hay cinco gráficas de estados, más LaTeX. La de Bloch no muestra
  correlaciones.
- `plot_histogram` para Sampler; barras de matplotlib para Estimator.
- `timeline.draw` muestra cuándo ocurre cada operación, con el `target` del
  backend.

Para seguir por tu cuenta:

- Grafica el estado de la lección con las cinco funciones y guarda cada figura
  con `savefig`.
- Usa `plot_histogram` con `number_to_keep=3` sobre un circuito aleatorio de 4
  qubits.
- Las guías originales de IBM:
  [visualize-circuits](https://quantum.cloud.ibm.com/docs/en/guides/visualize-circuits),
  [plot-quantum-states](https://quantum.cloud.ibm.com/docs/en/guides/plot-quantum-states),
  [visualize-results](https://quantum.cloud.ibm.com/docs/en/guides/visualize-results)
  y
  [visualize-circuit-timing](https://quantum.cloud.ibm.com/docs/en/guides/visualize-circuit-timing).
