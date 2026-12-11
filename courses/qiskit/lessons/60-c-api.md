# La API de C de Qiskit

El núcleo de Qiskit está escrito en Rust y expone una API de C. Vas a ver sus
dos usos: programas en C que llaman a Qiskit y extensiones de Python con la
parte crítica escrita en C.

Necesitas saber qué es un observable (`SparsePauliOp`, unidad 2) y qué es un
pase del transpilador (unidad 4). No necesitas compilador: los ejercicios se
hacen desde Python.

## Para qué sirve

- **Biblioteca independiente**: usar Qiskit desde programas en C, por ejemplo en
  supercomputación.
- **Extensiones de Python**: escribir en C las partes críticas de una extensión,
  como un pase del transpilador, para acelerarlas.

Es experimental: no hay todavía una interfaz binaria estable. Una extensión
compilada con Qiskit 2.4.0 funciona con la 2.4.1, pero puede fallar con la
2.5.0. Solo se garantiza compatibilidad dentro de la misma versión menor.

## Un observable en C

Este programa construye un observable de cien qubits. Empieza con un observable
cero y le añade un término: un coeficiente complejo, tres operadores de Pauli y
los índices de los qubits que tocan. Imprime sus propiedades y libera la memoria
al final, como en todo programa en C.

```c
#include <stdio.h>
#include <stdint.h>
#include <qiskit.h>

int main(int argc, char *argv[]) {
    uint32_t num_qubits = 100;
    QkObs *obs = qk_obs_zero(num_qubits);
    QkComplex64 coeff = {2, 0};
    QkBitTerm bit_terms[3] = {QkBitTerm_X, QkBitTerm_Y, QkBitTerm_Z};
    uint32_t indices[3] = {0, 1, 2};
    QkObsTerm term = {coeff, 3, bit_terms, indices, num_qubits};
    qk_obs_add_term(obs, &term);
    printf("num_qubits: %i\n", qk_obs_num_qubits(obs));
    printf("num_terms: %lu\n", qk_obs_num_terms(obs));
    qk_obs_free(obs);
    return 0;
}
```

### Antes de compilar, apuesta

El observable se creó con cien qubits, pero solo le añadimos un término, y ese
término toca tres qubits. ¿Qué imprime `qk_obs_num_terms(obs)`?

<details>
<summary>Resultado</summary>

`1`. Un término de Pauli es un producto de operadores sobre varios qubits, no
uno por cada operador ni por cada qubit.

</details>

## Compilar y ejecutar

Necesitas un compilador de Rust, un compilador de C compatible con C11,
`cbindgen` para generar la cabecera y la biblioteca de Python, que solo se usa
al enlazar. En la raíz del código de Qiskit, `make c` genera la biblioteca
compartida y la cabecera `qiskit.h`. Después compilas tu programa enlazando con
ella y añades su carpeta a la ruta de bibliotecas.

```sh
make c
gcc example.c -o example.o -I dist/c/include -L dist/c/lib -lqiskit
export LD_LIBRARY_PATH=dist/c/lib:$LD_LIBRARY_PATH
./example.o
```

```text
num_qubits: 100
num_terms: 1
```

En Windows hay dos caminos: para extensiones de Python basta el compilador de
Visual C++, porque las cabeceras vienen con el paquete `qiskit`; para la
biblioteca independiente hacen falta pasos adicionales.

## El mismo observable desde Python

El equivalente en Python es `SparsePauliOp.from_sparse_list`: recibe una lista
de tuplas `(pauli, qubits, coeficiente)` y el número de qubits. Cada tupla es un
solo término, aunque tenga varios operadores.

```python
from qiskit.quantum_info import SparsePauliOp

obs = SparsePauliOp.from_sparse_list([("XYZ", [0, 1, 2], 2.0)], num_qubits=100)
print(obs.num_qubits, len(obs))
```

```text
100 1
```

Las etiquetas de cada término salen de `paulis.to_labels()` y los coeficientes
de `coeffs`. Con un observable de cuatro qubits se ven mejor:

```python
otro = SparsePauliOp.from_sparse_list([("XYZ", [0, 1, 2], 2.0), ("ZZ", [1, 3], -1.0)], num_qubits=4)
print(otro.paulis.to_labels())
print([float(c.real) for c in otro.coeffs])
```

```text
['IZYX', 'ZIZI']
[2.0, -1.0]
```

**Piensa.** En la etiqueta `'IZYX'`, ¿en qué posición está el operador del qubit
0?

<details>
<summary>Respuesta</summary>

A la derecha. Como en las cadenas de bits, el qubit 0 es el último carácter: `X`
en el qubit 0, `Y` en el 1, `Z` en el 2 e `I` en el 3.

</details>

## Una extensión de Python en C

La otra forma de usar la API es una extensión: un paquete con la interfaz en
Python y el código rápido en C. La guía construye como ejemplo una versión en C
del pase `AddSpectatorMeasures`, que viste en la postselección. La estructura es
un `pyproject.toml` y un `setup.py` para compilar, un `__init__.py` con la
interfaz de Python y el archivo C.

```text
extension-module
├── pyproject.toml
├── setup.py
└── src/spectator_measures
    ├── __init__.py
    └── _coremodule.c
```

Desde Qiskit 2.4, las cabeceras de C vienen con el paquete de Python y
`qiskit.capi.get_include()` te da su carpeta, que pasas a `setuptools`:

```python
import os
import qiskit.capi

print(sorted(os.listdir(qiskit.capi.get_include())))
# setup.py:
# Extension(name="spectator_measures._core",
#           sources=["src/spectator_measures/_coremodule.c"],
#           include_dirs=[qiskit.capi.get_include()])
```

```text
['qiskit', 'qiskit.h']
```

## Dos capas: Python y C

El pase tiene dos capas. En Python, la clase hereda de `TransformationPass` y su
`run` delega en la función de C:

```text
class AddSpectatorMeasures(TransformationPass):
    def run(self, dag):
        _core.add_spectator_measures(dag, self.target, ...)   # en C
        return dag
```

En C, se define la macro `QISKIT_PYTHON_EXTENSION` antes de incluir `qiskit.h`,
y `Python.h` va primero. La lógica se escribe con tipos de la API de C, como
`QkDag` y `QkTarget`, sin tocar el intérprete. Y una función puente convierte
los argumentos de Python con los conversores `qk_convert_from_python`.

```c
#define QISKIT_PYTHON_EXTENSION
#include <Python.h>
#include <qiskit.h>
static uint32_t add_spectator_measures(QkDag *dag, QkTarget *target, ...);
static PyObject *py_add_spectator_measures(PyObject *self, PyObject *args, PyObject *kwargs);
```

Al final, `pip install .` compila el paquete y el pase se usa como cualquier
otro.

**Piensa.** Compilaste tu extensión con Qiskit 2.4.0. ¿Con qué versión de Qiskit
está garantizado que funcione al ejecutarse?

<details>
<summary>Respuesta</summary>

Con la 2.4.1: solo se garantiza dentro de la misma versión menor (2.4.x); con la
2.5.0 puede romperse. Por eso la guía fija la dependencia con `qiskit~=2.4.0`:
admite parches, no la siguiente menor.

</details>

## Tu turno

Tres ejercicios, todos en Python: resumir un observable de cien qubits, obtener
las etiquetas de Pauli de sus términos y escribir la restricción de versión que
deja pasar solo una versión menor.

```sh
rising pull qiskit/8.28
cd 8.28-resumen-observable
rising watch
```

Los otros dos son `qiskit/8.29` y `qiskit/8.30`.

## Para pensar

- Un colega quiere reescribir en C todo su código de Qiskit «para que vaya más
  rápido». ¿Qué le preguntarías antes de aconsejarle que lo haga?
- La API de C solo garantiza compatibilidad dentro de la misma versión menor.
  ¿Qué harías en un proyecto para que una actualización de Qiskit no rompa tu
  extensión sin que te enteres?

## Resumen

- La API de C es experimental y sirve para usar Qiskit desde C y para acelerar
  extensiones de Python.
- La biblioteca independiente se compila con `make c` (Rust, `cbindgen` y un
  compilador C11).
- Las extensiones usan `qiskit.capi.get_include()` y la macro
  `QISKIT_PYTHON_EXTENSION`.
- La compatibilidad solo está garantizada dentro de la misma versión menor: fija
  `qiskit~=2.4.0`.

Para seguir por tu cuenta:

- Lee la
  [referencia de la API de C](https://quantum.cloud.ibm.com/docs/en/api/qiskit-c)
  y busca las funciones para construir un circuito.
- Guías originales:
  [install-c-api](https://quantum.cloud.ibm.com/docs/en/guides/install-c-api) y
  [c-extension-for-python](https://quantum.cloud.ibm.com/docs/en/guides/c-extension-for-python).
