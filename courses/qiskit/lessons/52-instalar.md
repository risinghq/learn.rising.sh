# Instalar y configurar Qiskit

Vas a crear un entorno virtual, instalar el SDK y el cliente de IBM, y ajustar
la configuración local de Qiskit.

Necesitas Python de 64 bits y una terminal. Ninguna sección pide cuenta de IBM.

## El entorno virtual

Un entorno virtual es un Python aislado para cada proyecto: instalas lo que
quieras sin tocar el Python base de tu máquina. Si algo se rompe, borras el
entorno y empiezas de nuevo. Lo habitual es crearlo en una carpeta `.venv`
dentro del proyecto:

```text
mi-proyecto/
├── .venv/        ← el entorno virtual
└── programa.py
```

La página de Qiskit en PyPI indica qué versiones de Python soporta cada versión
de Qiskit.

## Crear y activar el entorno

Entra en la carpeta del proyecto, crea el entorno y actívalo:

```sh
$ python -m venv .venv
```

```sh
$ source .venv/bin/activate           # macOS y Linux
```

```sh
PS> .venv\Scripts\Activate.ps1        # Windows: PowerShell
$ source .venv/scripts/activate       # Windows: Git Bash
> .venv\Scripts\activate              # Windows: cmd
```

## Instalar con pip

Con el entorno activo, `pip` instala los paquetes y `pip list` muestra lo que
tienes:

```sh
$ pip install qiskit
$ pip install "qiskit[visualization]"
$ pip install jupyter && jupyter notebook
$ pip install qiskit-ibm-runtime
$ pip install -U qiskit qiskit-ibm-runtime
```

- `qiskit` es el SDK.
- El extra `visualization` añade lo necesario para dibujar circuitos y usar
  cuadernos.
- `jupyter` abre los cuadernos con `jupyter notebook`.
- `qiskit-ibm-runtime` es el cliente para los procesadores de IBM.
- `pip install -U` actualiza. Revisa las notas de versión con frecuencia.

## Comprobar la instalación

Importa `qiskit` e imprime su versión. Este curso usa Qiskit 2.6:

```python
import qiskit

print(".".join(qiskit.__version__.split(".")[:2]))
```

```text
2.6
```

Comprueba también el intérprete: debe ser CPython de 64 bits:

```python
import platform
import struct

print(platform.python_implementation(), struct.calcsize("P") * 8)
```

```text
CPython 64
```

Si solo vas a trabajar en local con los simuladores que trae Qiskit, ya
terminaste. Para el hardware de IBM necesitas además una cuenta; la guía de la
cuenta la cubre.

## Sistemas operativos

Qiskit clasifica los sistemas en tres niveles:

| Nivel | Qué significa                        | Sistemas                                             |
| ----- | ------------------------------------ | ---------------------------------------------------- |
| 1     | probado en cada cambio, con binarios | Linux x86_64, macOS ARM64, Windows 64, Linux AArch64 |
| 2     | binarios, sin pruebas en desarrollo  | macOS x86_64                                         |
| 3     | binarios sin probar, quizá compilar  | Linux ppc64le, Linux s390x                           |

Desde Qiskit 2.0 solo se soportan plataformas de 64 bits y solo el intérprete
CPython. PyPy, por ejemplo, no está soportado.

## Problemas frecuentes

Dos errores aparecen a menudo:

- **`No module named 'qiskit'` en un cuaderno**: casi siempre Jupyter está
  corriendo en otro entorno, por ejemplo el entorno base de Anaconda. Abre
  Jupyter desde el entorno donde instalaste Qiskit.
- **`Failed building wheel for ...`**: algún paquete no tiene binarios para tu
  plataforma y `pip` intenta compilarlo. Revisa la documentación de ese paquete
  para instalar lo que necesita para compilar.

**Piensa.** Instalaste Qiskit en tu `.venv`, pero abriste Jupyter desde Anaconda
Navigator y `import qiskit` falla. ¿Qué es lo más probable?

<details>
<summary>Respuesta</summary>

Jupyter está usando otro entorno, sin Qiskit. Elige el entorno correcto o lanza
Jupyter desde él. No es un problema del sistema operativo ni de compilación.

</details>

## Instalar desde el código fuente

Para la versión en desarrollo, o para contribuir, instala desde el código
fuente. Parte del SDK está escrito en Rust, así que necesitas un compilador de
Rust; lo más fácil es `rustup`:

```sh
$ git clone https://github.com/Qiskit/qiskit.git
$ cd qiskit
$ pip install -r requirements-dev.txt     # opcional: pruebas
$ pip install -e .                        # modo editable
$ python setup.py build_rust --release --inplace
```

En modo editable las extensiones se compilan sin optimizar;
`build_rust --release` las compila en modo release. Si cambias código en Rust,
vuelve a compilar. El cliente de IBM se instala igual desde su propio
repositorio, sin Rust: `git clone …/qiskit-ibm-runtime.git` y
`pip install -e ".[dev]"`.

### Antes de configurar, apuesta

Tu `settings.conf` fija el nivel de optimización por defecto en 0. Transpilas,
sin indicar nivel, un circuito con dos Hadamard seguidas. Dos Hadamard seguidas
se cancelan entre sí. ¿Cuántas quedan en el circuito transpilado?

<details>
<summary>Resultado</summary>

Las dos. Con el nivel 0 el transpilador no optimiza nada.

</details>

## Configuración local

Qiskit lee un archivo de configuración opcional, `settings.conf`, en la carpeta
`.qiskit` de tu usuario. Otra ruta se indica con la variable `QISKIT_SETTINGS`:

```text
[default]
circuit_drawer = mpl
circuit_mpl_style = default
state_drawer = hinton
transpile_optimization_level = 3
parallel = False
num_processes = 15
min_qpy_version = 14
```

- `circuit_drawer`: el dibujante por defecto, `text`, `mpl` o `latex`.
- `circuit_mpl_style`: el estilo de matplotlib.
- `state_drawer`: cómo se dibujan los estados.
- `transpile_optimization_level`: el nivel de `transpile` cuando la llamada no
  indica uno, de 0 a 3. `generate_preset_pass_manager` tiene su propio nivel por
  defecto.
- `parallel` y `num_processes`: el paralelismo con varios procesos.
- `min_qpy_version`: rechaza archivos QPY antiguos, por seguridad.

Con el nivel 0 no se optimiza nada, como en la apuesta: las dos Hadamard se
quedan aunque se cancelen. Comprobado directamente:

```python
from qiskit import QuantumCircuit, transpile

qc = QuantumCircuit(1)
qc.h(0)
qc.h(0)
print(dict(transpile(qc, optimization_level=0).count_ops()))
print(dict(transpile(qc, optimization_level=1).count_ops()))
```

```text
{'h': 2}
{}
```

## Variables de entorno

Algunas variables cambian el comportamiento de Qiskit:

| Variable                               | Efecto                                                       |
| -------------------------------------- | ------------------------------------------------------------ |
| `QISKIT_PARALLEL` · `QISKIT_NUM_PROCS` | multiprocesamiento y número máximo de procesos               |
| `RAYON_NUM_THREADS`                    | hilos del código multihilo (por defecto, uno por CPU lógica) |
| `QISKIT_FORCE_THREADS`                 | usar hilos aun dentro de procesos paralelos                  |
| `QISKIT_SABRE_ALL_THREADS`             | SABRE usa todas las CPU: mejor calidad, menos reproducible   |

Si Qiskit ya está en paralelo con procesos, no lanza además hilos, para no
saturar la CPU; `QISKIT_FORCE_THREADS` lo obliga.

**Piensa.** Quieres que Qiskit use como máximo 4 hilos en sus funciones
multihilo. ¿Qué variable defines?

<details>
<summary>Respuesta</summary>

`RAYON_NUM_THREADS=4`. `QISKIT_NUM_PROCS` limita procesos, que son otra cosa, y
`QISKIT_PARALLEL` solo se activa o se desactiva.

</details>

## Cuadernos

Un cuaderno de Jupyter es un archivo `.ipynb`, que por dentro es JSON: un
diccionario con `nbformat`, `nbformat_minor`, `metadata` y una lista `cells`.
Cada celda dice su `cell_type` (`code`, `markdown` o `raw`) y su `source`, el
texto como lista de líneas o como una sola cadena.

Este ejemplo lee el código de un cuaderno pequeño:

```python
import json

texto = json.dumps(
    {
        "nbformat": 4,
        "nbformat_minor": 5,
        "metadata": {},
        "cells": [
            {"cell_type": "markdown", "source": "# Título\n"},
            {
                "cell_type": "code",
                "source": ["x = 1\n", "print(x)\n"],
                "execution_count": None,
                "outputs": [],
            },
        ],
    }
)
cuaderno = json.loads(texto)
codigo = ["".join(c["source"]) for c in cuaderno["cells"] if c["cell_type"] == "code"]
print(codigo)
```

```text
['x = 1\nprint(x)\n']
```

También puedes trabajar en línea, sin instalar nada. Los cuadernos de IA de
OVHcloud traen Qiskit preinstalado, aunque no en todas las regiones, y qBraid
Lab lo añade desde su panel. En Google Colab, IBM Watson Studio o Azure Machine
Learning Studio basta con instalarlo en una celda:

```python no-run
%pip install qiskit
```

## Tu turno

Tres ejercicios. El primero corrige un `settings.conf` para dibujar con
matplotlib y transpilar sin optimizar:

```sh
rising pull qiskit/8.4
cd 8.4-settings-conf
rising watch
```

Los otros dos son `qiskit/8.5` (`8.5-codigo-del-cuaderno`, leer el código de un
`.ipynb`) y `qiskit/8.6` (`8.6-cuaderno-nuevo`, construir un cuaderno desde una
lista de celdas).

## Para pensar

- ¿Qué ventaja te da un entorno virtual por proyecto? Cuéntalo con un ejemplo de
  algo que podría salir mal sin él.
- Un cuaderno de marimo es un archivo `.py`; uno de Jupyter es un `.ipynb`. ¿Qué
  ventaja ves en el primero, y cuándo necesitarías convertirlo a Jupyter?

## Resumen

- Un entorno virtual por proyecto, en `.venv`.
- `pip install qiskit` para el SDK y `pip install qiskit-ibm-runtime` para el
  hardware de IBM.
- `No module named 'qiskit'` en un cuaderno: Jupyter corre en otro entorno.
- `~/.qiskit/settings.conf` y unas pocas variables (`RAYON_NUM_THREADS`,
  `QISKIT_PARALLEL`) ajustan dibujos, optimización y paralelismo.

Para seguir por tu cuenta:

- Crea un proyecto nuevo con su `.venv`, instala `qiskit[visualization]` y
  `qiskit-ibm-runtime`, y comprueba las versiones.
- Crea `~/.qiskit/settings.conf` con `circuit_drawer = mpl` y verifica que
  `qc.draw()` ya dibuja con matplotlib.
- Guías originales:
  [install-qiskit](https://quantum.cloud.ibm.com/docs/en/guides/install-qiskit)
  ·
  [install-qiskit-source](https://quantum.cloud.ibm.com/docs/en/guides/install-qiskit-source)
  ·
  [configure-qiskit-local](https://quantum.cloud.ibm.com/docs/en/guides/configure-qiskit-local)
  ·
  [online-lab-environments](https://quantum.cloud.ibm.com/docs/en/guides/online-lab-environments)
  ·
  [install-qiskit-runtime](https://quantum.cloud.ibm.com/docs/en/guides/install-qiskit-runtime)
  ·
  [install-qiskit-runtime-source](https://quantum.cloud.ibm.com/docs/en/guides/install-qiskit-runtime-source).
