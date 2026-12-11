# Tu primer circuito: un estado de Bell

Vas a construir dos qubits entrelazados en tu computadora, sin cuenta ni clave
de acceso.

Necesitas saber escribir Python y haber instalado `rising` con su extra `web`,
que trae Qiskit.

## Construir el circuito

Un `QuantumCircuit(2)` tiene dos qubits, y ambos empiezan en $|0\rangle$. Se
aplica una puerta Hadamard al qubit 0, una CNOT con el qubit 0 como control y el
1 como objetivo, y se miden los dos.

```python
from qiskit import QuantumCircuit

qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
qc.measure_all()
print(qc.draw())
```

```text
        ┌───┐      ░ ┌─┐
   q_0: ┤ H ├──■───░─┤M├───
        └───┘┌─┴─┐ ░ └╥┘┌─┐
   q_1: ─────┤ X ├─░──╫─┤M├
             └───┘ ░  ║ └╥┘
meas: 2/══════════════╩══╩═
                      0  1
```

`measure_all` añade una barrera y un registro de bits clásicos llamado `meas`,
donde quedan los resultados.

### Antes de ejecutar, apuesta

Vas a medir los dos qubits 1024 veces. ¿Qué cadenas de bits van a salir, y
cuántas veces cada una?

<details>
<summary>Resultado</summary>

Solo `00` y `11`, cerca de 512 veces cada una. `01` y `10` no salen nunca.

</details>

## Ejecutar con un Sampler

Para ejecutarlo se usa una primitiva. `StatevectorSampler` calcula el estado
exacto y luego toma muestras, como lo haría un computador cuántico sin ruido.
`run` recibe una lista de circuitos, aquí uno solo.

```python
from qiskit.primitives import StatevectorSampler

sampler = StatevectorSampler(seed=7)
resultado = sampler.run([qc], shots=1024).result()
print(resultado[0].data.meas.get_counts())
```

```text
{'11': 507, '00': 517}
```

La última línea se lee de izquierda a derecha: el primer circuito de la lista
(`[0]`), sus datos (`.data`), el registro `.meas` y los conteos de cada cadena.

Con `seed=7` la salida se repite. Quita la semilla y los números cambian en cada
ejecución, porque son muestras al azar.

## Por qué solo `00` y `11`

El estado empieza en $|00\rangle$. La Hadamard pone al qubit 0 en superposición,
y la CNOT invierte el qubit 1 solo en el término donde el qubit 0 vale 1:

$$ |00\rangle
\;\xrightarrow{H_0}\; \tfrac{1}{\sqrt2}\big(|00\rangle + |01\rangle\big)
\;\xrightarrow{CX}\; \tfrac{1}{\sqrt2}\big(|00\rangle + |11\rangle\big)$$

Qiskit escribe el qubit 0 a la derecha: $|q_1 q_0\rangle$.

El resultado es el estado de Bell. Cada qubit por separado es una moneda
perfecta, mitad 0 y mitad 1. Los dos juntos coinciden siempre.

**Calcula.** Si mides solo el qubit 0, ¿con qué probabilidad sale 1?

<details>
<summary>Respuesta</summary>

1/2. El qubit 0 vale 1 solo en $|11\rangle$, con probabilidad
$|1/\sqrt2|^2 = 1/2$.

</details>

Dos monedas trucadas que siempre caen igual darían los mismos conteos. La
diferencia con el entrelazamiento aparece al medir en otras bases. Lo verás con
la otra primitiva, `Estimator`.

## Tres qubits

Añade una segunda CNOT, del qubit 1 al 2.

**Piensa.** ¿Qué cadenas van a salir ahora?

<details>
<summary>Respuesta</summary>

Solo `000` y `111`. La segunda CNOT copia el valor del qubit 1 en el qubit 2, así
que los tres coinciden. Es un estado GHZ.

</details>

```python
ghz = QuantumCircuit(3)
ghz.h(0)
ghz.cx(0, 1)
ghz.cx(1, 2)
ghz.measure_all()
print(sampler.run([ghz], shots=1024).result()[0].data.meas.get_counts())
```

```text
{'111': 507, '000': 517}
```

## Ver el histograma

`plot_histogram` dibuja los conteos. En un cuaderno la figura aparece sola. En un
programa necesitas además `plt.show()`:

```python
import matplotlib.pyplot as plt
from qiskit.visualization import plot_histogram

plot_histogram(resultado[0].data.meas.get_counts())
plt.show()
```

## Tu turno

Tres ejercicios sobre el estado de Bell: conseguir que los qubits salgan siempre
distintos, escribir un GHZ de cualquier tamaño y corregir un Bell que está mal.

```sh
rising pull qiskit/1.1
cd 1.1-bell-distinto
rising watch
```

Los otros dos son `qiskit/1.2` y `qiskit/1.3`.

## Tu proyecto: una cadena de espines

A lo largo del curso construyes un solo proyecto: simular una cadena de espines,
el modelo de Ising con campo transversal, y ejecutarlo al final en un computador
cuántico real.

$$H = J\sum_i Z_i Z_{i+1} + h\sum_i X_i$$

El término $ZZ$ alinea a los espines vecinos y el término $X$ los hace girar. La
pregunta es cómo evoluciona la magnetización al encender el campo de golpe.

El primer hito es un paso de tiempo para dos espines. Exponenciar $H$ de una vez
es exacto. El paso de Trotter aplica cada término por separado, con una puerta
`rzz` entre los vecinos y una `rx` en cada qubit. Los ejercicios `qiskit/1.4`,
`qiskit/1.5` y `qiskit/1.6` escriben el Hamiltoniano, construyen el paso y miden
cuánto se aparta del resultado exacto.

## Para pensar

- ¿Por qué en el estado de Bell nunca sale `01`? Explícalo sin fórmulas.
- Dos monedas trucadas también dan solo `00` y `11`. ¿Qué habría que medir para
  distinguirlas de un estado entrelazado?

## Resumen

- `QuantumCircuit`, `h`, `cx` y `measure_all` construyen un estado de Bell.
- `StatevectorSampler` lo ejecuta en tu computadora, sin cuenta.
- Los conteos se leen con `resultado[0].data.meas.get_counts()`.
- Salen solo `00` y `11`: cada qubit es aleatorio, pero los dos coinciden.

Para seguir por tu cuenta:

- Repite el GHZ con 10 qubits y un bucle. ¿Cambia el tiempo de ejecución?
- La [guía original de IBM](https://quantum.cloud.ibm.com/docs/en/guides/quick-start).
$$
