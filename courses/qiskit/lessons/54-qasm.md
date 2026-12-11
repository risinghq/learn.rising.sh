# OpenQASM y guardar circuitos

OpenQASM, el lenguaje ensamblador cuántico abierto, describe circuitos como
secuencias ordenadas de operaciones con parámetros: puertas, mediciones y
resets, más cálculo clásico en tiempo real. Su papel principal es ser la lengua
franca entre herramientas: puedes construir un circuito con una, transpilar con
otra y pasarlo entre ellas en OpenQASM.

Necesitas `rising` con su extra `web`, que trae Qiskit y el importador de
OpenQASM 3.

## Las dos versiones

La versión más reciente, OpenQASM 3, añadió control de flujo con feedforward,
modificadores de puertas y descripciones de pulsos:

```text
OPENQASM 3;
include "stdgates.inc";
qubit[3] q;
bit[3] c;
h q[0];
for int k in [0:1] {
  cx q[k], q[k+1];
}
c = measure q;
```

## Importar OpenQASM 2

Para importar OpenQASM 2 hay dos funciones: `qasm2.load`, que lee un archivo, y
`qasm2.loads`, que recibe el programa como texto. Este programa crea un estado
de Bell y `loads` lo convierte en un `QuantumCircuit`:

```python
import qiskit.qasm2

programa = """
OPENQASM 2.0;
include "qelib1.inc";
qreg q[2];
creg c[2];
h q[0];
cx q[0], q[1];
measure q -> c;
"""
circuito = qiskit.qasm2.loads(programa)
print(circuito.count_ops())
```

```text
OrderedDict({'measure': 2, 'h': 1, 'cx': 1})
```

Qiskit trata el archivo `qelib1.inc` como la biblioteca estándar, con
exactamente las puertas del artículo original de OpenQASM 2, y las representa
con las puertas de su propia biblioteca.

## Puertas propias al importar

Las puertas definidas en el programa con `gate` se importan, por defecto, como
puertas personalizadas. Puedes decirle al importador qué clase usar con
`CustomInstruction`: el nombre, el número de parámetros, el número de qubits y
el constructor. Con `builtin=True`, la puerta está disponible aunque el programa
no la defina, útil con plataformas que tratan sus puertas base como
incorporadas.

Hay una trampa histórica: el exportador de Qiskit asumía que `qelib1` tiene más
puertas de las que tiene, como `rxx`. Un archivo antiguo que la use falla al
importarse:

```python
viejo = """
OPENQASM 2.0;
include "qelib1.inc";
qreg q[2];
rxx(0.5) q[0], q[1];
"""
try:
    qiskit.qasm2.loads(viejo)
except qiskit.qasm2.QASM2ParseError as error:
    print("Error:", str(error).splitlines()[0])
antiguo = qiskit.qasm2.loads(viejo, custom_instructions=qiskit.qasm2.LEGACY_CUSTOM_INSTRUCTIONS)
print(dict(antiguo.count_ops()))
```

```text
Error: "<input>:5,0: 'rxx' is not defined in this scope"
{'rxx': 1}
```

Para releer esos archivos, pasa `LEGACY_CUSTOM_INSTRUCTIONS`. También puedes
añadir funciones clásicas propias con `CustomClassical` y activar el modo
estricto, que sigue la especificación al pie de la letra:

```python
import math
from qiskit.circuit.library import RZXGate

customs = [qiskit.qasm2.CustomInstruction("rzx", 1, 2, RZXGate)]
qiskit.qasm2.loads(programa, custom_instructions=customs)
qiskit.qasm2.loads(
    programa, custom_classical=[qiskit.qasm2.CustomClassical("arctan", 2, math.atan2)], strict=False
)
```

### Antes de exportar, apuesta

En OpenQASM 2 la medición se escribe con una flecha, `measure q[0] -> meas[0];`.
Vas a exportar el mismo circuito a OpenQASM 3. ¿Cómo crees que se escribirá la
medición del primer qubit?

<details>
<summary>Resultado</summary>

Como una asignación: `meas[0] = measure q[0];`. La flecha desaparece y el bit
recibe el resultado de `measure`.

</details>

## Exportar

`qasm2.dumps` devuelve el texto y `qasm2.dump` lo escribe en un archivo. Lo
mismo con `qasm3`:

```python
from qiskit import QuantumCircuit, qasm3

qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
qc.measure_all()
print(qasm3.dumps(qc))
```

```text
OPENQASM 3.0;
include "stdgates.inc";
bit[2] meas;
qubit[2] q;
h q[0];
cx q[0], q[1];
barrier q[0], q[1];
meas[0] = measure q[0];
meas[1] = measure q[1];
```

Fíjate en las diferencias: los registros se declaran con `qubit` y `bit`, y la
medición es una asignación.

## Importar OpenQASM 3

Para importar OpenQASM 3 hace falta un paquete extra, `qiskit-qasm3-import`;
esta parte aún está en fase exploratoria y puede cambiar:

```sh
$ pip install qiskit-qasm3-import
```

Las funciones son las mismas, `load` y `loads`. El importador entiende entradas,
alias con `let`, puertas propias con modificadores como `ctrl` o `inv`, bucles
`while` e `if`:

```python
import qiskit.qasm3

circuito3 = qiskit.qasm3.loads("""
OPENQASM 3.0;
include "stdgates.inc";
qubit[2] q;
bit[2] c;
h q[0];
cx q[0], q[1];
c = measure q;
""")
print(circuito3.num_qubits, circuito3.num_clbits)
```

```text
2 2
```

## ¿Qué funciona dónde?

La tabla de funciones de OpenQASM 3 distingue dos cosas: si el SDK puede
representarla y si el servicio de IBM puede ejecutarla en hardware:

| Función                                                         | SDK     | IBM QPU |
| --------------------------------------------------------------- | ------- | ------- |
| comentarios, `bit`, `barrier`, `delay`, `U`, `reset`, `measure` | sí      | sí      |
| `if` / `else`                                                   | sí      | sí      |
| `while`, `else if`, `box`, `ctrl @`, `inv @`, `gphase`          | parcial | no      |
| `for`                                                           | parcial | no      |
| `int`, `uint`, `bool`, comparaciones                            | parcial | sí      |
| `stretch`                                                       | parcial | parcial |

Las puertas propias y los modificadores se resuelven al transpilar al ISA del
backend. Los tipos `int`, `uint` o `bool`, que el importador aún no lee, sí se
ejecutan en hardware si los construyes desde Python. Y ojo: el control de flujo
anidado, como un `if` dentro de otro `if`, no se puede ejecutar en hardware.

**Piensa.** Tu circuito tiene un `if` dentro de otro `if`. ¿Se puede ejecutar en
el hardware de IBM?

<details>
<summary>Respuesta</summary>

No: el control de flujo anidado, incluido `else if`, se puede representar en
Qiskit pero no ejecutar en hardware.

</details>

### Antes de guardar con QPY, apuesta

Para guardar un circuito exactamente como es, con todos sus objetos de Qiskit,
usa QPY, el formato binario de serialización. `qpy.dump` escribe un circuito en
un archivo abierto en modo binario y `qpy.load` lo lee de vuelta. ¿Qué crees que
devuelve `qpy.load`?

<details>
<summary>Resultado</summary>

Una lista de circuitos, aunque hayas guardado uno solo. Hay que tomar el
elemento cero.

</details>

## Guardar circuitos con QPY

`qpy.dump` escribe uno o varios circuitos en un archivo abierto en modo binario,
`qpy.dump(qc, archivo)`, y `qpy.load` los lee. Un archivo QPY se podrá leer con
versiones más nuevas de Qiskit, aunque no necesariamente con versiones más
viejas.

No siempre quieres un archivo en el disco: a veces los bytes van a una base de
datos o a una red. `io.BytesIO` es un archivo que vive en la memoria, y `dump`
lo acepta como cualquier otro:

```python
import io
from qiskit import qpy

buffer = io.BytesIO()
qpy.dump(qc, buffer)
datos = buffer.getvalue()
print(type(datos).__name__, len(datos) > 0)

restaurado = qpy.load(io.BytesIO(datos))
print(type(restaurado).__name__, restaurado[0] == qc)
```

```text
bytes True
list True
```

La respuesta de `load` es siempre una lista: ahí está la confirmación de tu
apuesta.

**Piensa.** Quieres guardar un circuito con parámetros y control de flujo para
seguir trabajando mañana con Qiskit. ¿Qué formato conserva todo con más
fidelidad?

<details>
<summary>Respuesta</summary>

QPY: guarda el objeto de Qiskit completo. OpenQASM es ideal para intercambiar
con otras herramientas, pero no todo va y vuelve igual.

</details>

## Tu turno

Tres ejercicios sobre importar, exportar y guardar. El primero importa un
programa OpenQASM 2 y apuesta cuántas instrucciones salen:

```sh
rising pull qiskit/8.10
cd 8.10-instrucciones-qasm
rising watch
```

Los otros dos son `qiskit/8.11` (`8.11-qasm-antiguo`, releer un programa que usa
`rxx` con las instrucciones heredadas) y `qiskit/8.12` (`8.12-qpy`, guardar y
cargar un circuito con QPY, sin tocar el disco).

## Para pensar

- ¿Cuándo elegirías OpenQASM y cuándo QPY para guardar un circuito? Responde
  según quién lo va a leer.
- Quieres guardar el circuito de Trotter de tu proyecto para usarlo en el hito
  V. ¿Qué formato usarías, y qué podría salir mal si eliges el otro?

## Resumen

- OpenQASM es la lengua franca entre herramientas, en las versiones 2 y 3.
- `qasm2.loads`/`load`/`dumps`/`dump`, con `CustomInstruction`,
  `LEGACY_CUSTOM_INSTRUCTIONS` y `strict` para los casos difíciles.
- `qasm3.dumps`/`dump` exportan; importar requiere `qiskit-qasm3-import`.
- QPY (`qpy.dump`, `qpy.load`) guarda el objeto completo; `load` devuelve una
  lista.

Para seguir por tu cuenta:

- Exporta a OpenQASM 3 un circuito con `if_test` y lee cómo queda el bloque
  `if`.
- Copia el programa OpenQASM 3 de la guía original, con `input`, `let` y
  `while`, y cárgalo con `qasm3.loads`.
- Guías originales:
  [introduction-to-qasm](https://quantum.cloud.ibm.com/docs/en/guides/introduction-to-qasm)
  ·
  [interoperate-qiskit-qasm2](https://quantum.cloud.ibm.com/docs/en/guides/interoperate-qiskit-qasm2)
  ·
  [interoperate-qiskit-qasm3](https://quantum.cloud.ibm.com/docs/en/guides/interoperate-qiskit-qasm3)
  ·
  [qasm-feature-table](https://quantum.cloud.ibm.com/docs/en/guides/qasm-feature-table)
  · [save-circuits](https://quantum.cloud.ibm.com/docs/en/guides/save-circuits).
