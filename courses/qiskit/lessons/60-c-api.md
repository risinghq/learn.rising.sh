# Qiskit's C API

Qiskit's core is written in Rust and exposes a C API. You will see its two uses:
C programs that call Qiskit, and Python extensions whose critical part is
written in C.

You need to know what an observable is (`SparsePauliOp`, unit 2) and what a
transpiler pass is (unit 4). You do not need a compiler: the exercises are done
from Python.

## What it is for

- **Standalone library**: use Qiskit from C programs, for example in
  supercomputing.
- **Python extensions**: write the critical parts of an extension in C, such as
  a transpiler pass, to speed them up.

It is experimental: there is no stable binary interface yet. An extension
compiled with Qiskit 2.4.0 works with 2.4.1, but it may fail with 2.5.0.
Compatibility is only guaranteed within the same minor version.

## An observable in C

This program builds a hundred-qubit observable. It starts with a zero observable
and adds one term to it: a complex coefficient, three Pauli operators and the
indices of the qubits they act on. It prints its properties and frees the memory
at the end, as in any C program.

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

### Before compiling, place a bet

The observable was created with one hundred qubits, but we only added one term,
and that term touches three qubits. What does `qk_obs_num_terms(obs)` print?

<details>
<summary>Result</summary>

`1`. A Pauli term is a product of operators over several qubits, not one per
operator or one per qubit.

</details>

## Compile and run

You need a Rust compiler, a C compiler compatible with C11, `cbindgen` to
generate the header, and the Python library, which is only used when linking. In
the root of the Qiskit source, `make c` generates the shared library and the
`qiskit.h` header. Then you compile your program linking against it and add its
folder to the library path.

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

On Windows there are two paths: for Python extensions the Visual C++ compiler is
enough, because the headers come with the `qiskit` package; for the standalone
library you need extra steps.

## The same observable from Python

The Python equivalent is `SparsePauliOp.from_sparse_list`. It takes a list of
`(pauli, qubits, coefficient)` tuples and the number of qubits. Each tuple is a
single term, even if it has several operators.

```python
from qiskit.quantum_info import SparsePauliOp

obs = SparsePauliOp.from_sparse_list([("XYZ", [0, 1, 2], 2.0)], num_qubits=100)
print(obs.num_qubits, len(obs))
```

```text
100 1
```

The label of each term comes from `paulis.to_labels()` and the coefficients from
`coeffs`. They are easier to see with a four-qubit observable:

```python
other = SparsePauliOp.from_sparse_list(
    [("XYZ", [0, 1, 2], 2.0), ("ZZ", [1, 3], -1.0)], num_qubits=4
)
print(other.paulis.to_labels())
print([float(c.real) for c in other.coeffs])
```

```text
['IZYX', 'ZIZI']
[2.0, -1.0]
```

**Think.** In the label `'IZYX'`, which position holds the operator of qubit 0?

<details>
<summary>Answer</summary>

On the right. As in bit strings, qubit 0 is the last character: `X` on qubit 0,
`Y` on 1, `Z` on 2 and `I` on 3.

</details>

## A Python extension in C

The other way to use the API is an extension: a package with the interface in
Python and the fast code in C. The guide builds, as an example, a C version of
the `AddSpectatorMeasures` pass, which you saw in postselection. The structure
is a `pyproject.toml` and a `setup.py` to build, an `__init__.py` with the
Python interface and the C file.

```text
extension-module
├── pyproject.toml
├── setup.py
└── src/spectator_measures
    ├── __init__.py
    └── _coremodule.c
```

Since Qiskit 2.4, the C headers come with the Python package, and
`qiskit.capi.get_include()` gives you their folder, which you pass to
`setuptools`:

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

## Two layers: Python and C

The pass has two layers. In Python, the class inherits from `TransformationPass`
and its `run` delegates to the C function:

```text
class AddSpectatorMeasures(TransformationPass):
    def run(self, dag):
        _core.add_spectator_measures(dag, self.target, ...)   # in C
        return dag
```

In C, you define the `QISKIT_PYTHON_EXTENSION` macro before including
`qiskit.h`, and `Python.h` goes first. The logic is written with C API types,
such as `QkDag` and `QkTarget`, without touching the interpreter. A bridge
function converts the Python arguments with the `qk_convert_from_python`
converters.

```c
#define QISKIT_PYTHON_EXTENSION
#include <Python.h>
#include <qiskit.h>
static uint32_t add_spectator_measures(QkDag *dag, QkTarget *target, ...);
static PyObject *py_add_spectator_measures(PyObject *self, PyObject *args, PyObject *kwargs);
```

At the end, `pip install .` builds the package and the pass is used like any
other.

**Think.** You compiled your extension with Qiskit 2.4.0. With which Qiskit
version is it guaranteed to work at run time?

<details>
<summary>Answer</summary>

With 2.4.1: it is only guaranteed within the same minor version (2.4.x); with
2.5.0 it may break. That is why the guide pins the dependency with
`qiskit~=2.4.0`: it admits patches, not the next minor.

</details>

## Your turn

Three exercises, all in Python: summarize a hundred-qubit observable, get the
Pauli labels of its terms, and write the version constraint that lets only one
minor version through.

```exercise
observable-summary
observable-labels
version-constraint
```

## To think about

- A colleague wants to rewrite all their Qiskit code in C "to make it faster".
  What would you ask before advising them to do it?
- The C API only guarantees compatibility within the same minor version. What
  would you do in a project so that a Qiskit update does not break your
  extension without you noticing?

## Summary

- The C API is experimental and is used to call Qiskit from C and to speed up
  Python extensions.
- The standalone library is built with `make c` (Rust, `cbindgen` and a C11
  compiler).
- Extensions use `qiskit.capi.get_include()` and the `QISKIT_PYTHON_EXTENSION`
  macro.
- Compatibility is only guaranteed within the same minor version: pin
  `qiskit~=2.4.0`.

To continue on your own:

- Read the [C API reference](https://quantum.cloud.ibm.com/docs/en/api/qiskit-c)
  and find the functions that build a circuit.
- Original guides:
  [install-c-api](https://quantum.cloud.ibm.com/docs/en/guides/install-c-api)
  and
  [c-extension-for-python](https://quantum.cloud.ibm.com/docs/en/guides/c-extension-for-python).
