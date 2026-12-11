# Control clásico y feedforward

Hasta ahora los circuitos eran fijos: puertas y, al final, mediciones. Los
circuitos dinámicos miden qubits a mitad de la ejecución y, según el resultado,
deciden qué hacer después, dentro del propio circuito. A eso se le llama
feedforward clásico.

Necesitas saber usar el `Sampler` de Qiskit Aer, de la unidad de simulación.

## Las cuatro construcciones

El feedforward ya tiene usos concretos: preparar estados como GHZ o W con
circuitos poco profundos, entrelazar qubits lejanos en el mismo chip o muestrear
circuitos tipo IQP. Qiskit ofrece cuatro construcciones, cada una como un método
del circuito que se usa con `with`:

| Construcción | Método       |
| ------------ | ------------ |
| if / else    | `if_test`    |
| switch       | `switch`     |
| for          | `for_loop`   |
| while        | `while_loop` |

## `if`: corregir el azar

### Antes del primer `if`, apuesta

Una Hadamard y una medición: el bit sale 0 o 1 al azar. Si salió 1, se aplica
una X y se mide otra vez. ¿Qué sale en la segunda medición?

<details>
<summary>Resultado</summary>

Siempre 0. Si la primera medición dio 1, la X devuelve el qubit a 0; si dio 0,
ya estaba. El `if` corrige el azar con feedforward. Si apostaste por azar,
olvidaste que el `if` actúa antes de la segunda medición.

</details>

Para simular circuitos dinámicos se usa el `Sampler` de Qiskit Aer:

```python
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit_aer.primitives import SamplerV2

qubits = QuantumRegister(1, "q")
clbits = ClassicalRegister(1, "c")
circuit = QuantumCircuit(qubits, clbits)
(q0,), (c0,) = qubits, clbits

circuit.h(q0)
circuit.measure(q0, c0)
with circuit.if_test((c0, 1)):
    circuit.x(q0)
circuit.measure(q0, c0)

print(SamplerV2().run([circuit]).result()[0].data.c.get_counts())
```

```text
{'0': 1024}
```

## `else` y condiciones sobre registros

El `with` de `if_test` puede guardar un objeto `else_`, que abre el bloque
contrario. La condición también puede comparar un registro completo con un
entero: `(clbits, 0b001)` se cumple cuando los bits valen `001`. En el dibujo de
Qiskit, la condición aparece como círculos sobre los bits clásicos: lleno para
1, vacío para 0.

```python
tres = QuantumCircuit(QuantumRegister(3, "q"), ClassicalRegister(3, "c"))
q = tres.qubits
cr = tres.cregs[0]

with tres.if_test((cr[0], 1)) as else_:
    tres.h(q[1])
with else_:
    tres.x(q[1])

with tres.if_test((cr, 0b001)):
    tres.x(q[2])
```

## `switch`

`switch` elige entre varios casos según el valor de un bit o de un registro.
Cada caso se abre con `case`; un caso puede cubrir varios valores.
`case.DEFAULT` se ejecuta si ningún otro coincide. Y a diferencia de otros
lenguajes, solo se ejecuta un bloque: no hay caída al siguiente caso.

```python
with tres.switch(cr) as case:
    with case(0b000, 0b011):
        tres.z(q[2])
    with case(0b001):
        tres.y(q[2])
    with case(case.DEFAULT):
        tres.x(q[2])
```

## `for` y `while`

`for_loop` repite operaciones sobre una secuencia de valores. `while_loop`
repite mientras se cumpla una condición. Ojo: repite _mientras_, no _hasta_ que
se cumpla.

### Antes del `while`, apuesta

El circuito aplica Hadamard a dos qubits y los mide, y repite mientras salga
`11`. Al terminar, ¿con qué frecuencia crees que aparecerá `11`?

<details>
<summary>Resultado</summary>

Nunca: el bucle solo termina cuando sale otra cosa. Los otros tres resultados
salen con frecuencias parecidas.

</details>

```python
q2 = QuantumRegister(2, "q")
c2 = ClassicalRegister(2, "c")
bucle = QuantumCircuit(q2, c2)

with bucle.for_loop(range(5)) as _:
    bucle.x(q2[0])

bucle.h([q2[0], q2[1]])
bucle.measure([q2[0], q2[1]], [c2[0], c2[1]])
with bucle.while_loop((c2, 0b11)):
    bucle.h([q2[0], q2[1]])
    bucle.measure([q2[0], q2[1]], [c2[0], c2[1]])

print(SamplerV2(seed=5).run([bucle], shots=1024).result()[0].data.c.get_counts())
```

```text
{'01': 352, '00': 307, '10': 365}
```

**Piensa.** En este circuito, tras la Hadamard y la medición el `switch` aplica
`h` si salió 0 y `z` si salió 1, y después se mide otra vez. ¿Qué sale más a
menudo en la segunda medición?

```python
moneda = QuantumCircuit(qubits, clbits)
moneda.h(q0)
moneda.measure(q0, c0)
with moneda.switch(c0) as case:
    with case(0):
        moneda.h(q0)
    with case(1):
        moneda.z(q0)
moneda.measure(q0, c0)
```

<details>
<summary>Respuesta</summary>

Sale 1 más a menudo. Si el primer bit fue 0, la segunda Hadamard deja el qubit
en $|+\rangle$ y la medida es al azar; si fue 1, la `z` solo cambia la fase y la
segunda medición da 1 seguro. En total, 1 sale unas tres veces de cuatro.

</details>

## Expresiones clásicas

El módulo `qiskit.circuit.classical` permite calcular con bits durante la
ejecución. `expr.lift` convierte un bit en una expresión, y `expr.bit_xor`
calcula la paridad de varios. Con esto se prepara un GHZ de muchos qubits con un
circuito poco profundo: se crean pares de Bell, se miden los qubits que los unen
y cada qubit se corrige con una X si la paridad de las mediciones anteriores es
impar.

`store` guarda el resultado de una expresión en otro registro para reutilizarlo:
aquí guarda el NOT de un registro entero de una vez, en paralelo, en lugar de
negar bit por bit.

```python
from qiskit.circuit.classical import expr

qr = QuantumRegister(4, "q")
mr = ClassicalRegister(3, "m")
temp = ClassicalRegister(3, "t")
qc = QuantumCircuit(qr, mr, temp)
qc.h([qr[0], qr[1], qr[2]])
qc.measure([qr[0], qr[1], qr[2]], [mr[0], mr[1], mr[2]])

parity = expr.lift(mr[0])
for k in [1, 2]:
    parity = expr.bit_xor(mr[k], parity)
with qc.if_test(parity):
    qc.x(qr[3])

qc.store(temp, expr.bit_not(mr))
```

## `stretch`: tiempos relativos

En hardware importan los tiempos. Desde Qiskit 2.0, los `delay` pueden tener
duración `stretch`: relativa en vez de absoluta. Su valor concreto se resuelve
al compilar, cuando ya se conoce cuánto dura cada puerta calibrada.

Un uso típico: mientras el qubit 0 ejecuta un bloque condicional, el qubit 1
espera ocioso y acumula errores. Le aplicamos desacoplamiento dinámico: retraso
`s`, X, retraso `2s`, X, retraso `s`. Un par de barreras marca el intervalo, y
el compilador elige `s` para que todo llene exactamente ese tiempo.

```python
compa = QuantumCircuit(2)
s = compa.add_stretch("s")
compa.delay(s, 1)
compa.x(1)
compa.delay(expr.mul(s, 2), 1)
compa.x(1)
compa.delay(s, 1)
compa.barrier()
```

Un ejemplo numérico: el qubit 0 espera 100 unidades de tiempo; en el qubit 1 hay
tres retrasos `a` y tres X de 8 unidades cada una. La ecuación es

$$3a + 3 \cdot 8 = 100 \;\Rightarrow\; a = 25,\ \text{resto } 1$$

En el servicio de IBM, el resto se suma al primer retraso que usa el stretch:
26, 25, 25.

El soporte en hardware es experimental, con límites: un stretch por conjunto de
qubits entre barreras, cada stretch en una sola región entre barreras,
expresiones de la forma $X \cdot \text{stretch} + Y$ y nunca retrasos negativos.

**Calcula.** El qubit 0 espera `delay(60)` y el qubit 1 lleva
`a, X, a, X, a, X, a`, con cada X de 8 unidades. ¿Cuánto vale `a`?

<details>
<summary>Respuesta</summary>

$4a + 3 \cdot 8 = 60$, así que $a = 9$.

</details>

## Tu turno

Tres ejercicios: predecir qué sale al corregir la moneda con `if_test`, cambiar
la condición para que el resultado final sea siempre 1 y escribir la función que
repite el experimento con `while_loop` hasta medir 1.

```sh
rising pull qiskit/6.19
cd 6.19-corregir-moneda
rising watch
```

Los otros dos son `qiskit/6.20` y `qiskit/6.21`.

## Para pensar

- Medir a mitad del circuito cambia lo que un circuito puede hacer. ¿Qué
  circuito de los que ya conoces se beneficiaría de una medición intermedia?
- El `while_loop` repite hasta que el bit valga lo que pides. ¿Qué pasa si el
  experimento nunca da ese resultado? ¿Cómo acotarías los intentos?

## Resumen

- Un circuito dinámico mide a mitad de camino y decide: feedforward.
- `if_test` (+ `else_`), `switch` (+ `case.DEFAULT`), `for_loop` y `while_loop`,
  siempre con `with`.
- `qiskit.circuit.classical.expr` calcula paridades y `store` guarda resultados
  para reutilizarlos.
- `stretch` da duraciones relativas que el compilador resuelve.

Para seguir por tu cuenta:

- Ejecuta el `while_loop` en Aer y comprueba que `11` nunca aparece.
- Guías originales:
  [classical-feedforward-and-control-flow](https://quantum.cloud.ibm.com/docs/en/guides/classical-feedforward-and-control-flow)
  y [stretch](https://quantum.cloud.ibm.com/docs/en/guides/stretch).
