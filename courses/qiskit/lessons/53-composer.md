# IBM Quantum Composer

IBM Quantum Composer es una herramienta gráfica: arrastras puertas sobre los
cables de los qubits y construyes circuitos sin escribir código. Mientras
construyes ves cómo cambia el estado, puedes ejecutar en hardware real y genera
el código OpenQASM o Qiskit equivalente.

Esta página no pide cuenta: la leerás toda sin entrar a IBM Quantum. Sí
necesitas `rising` con su extra `web`, que trae Qiskit.

## La interfaz

La interfaz tiene seis partes:

| Parte                   | Para qué                                             |
| ----------------------- | ---------------------------------------------------- |
| Catálogo de operaciones | las puertas, por colores; clic derecho → Info        |
| Editor de código        | OpenQASM (editable) y Qiskit (solo lectura)          |
| Editor gráfico          | arrastrar puertas a los cables                       |
| Barra de herramientas   | deshacer, alineación y el modo **inspección**        |
| Discos de fase          | estado local de cada qubit al final de su cable      |
| Visualizaciones         | un simulador de vector de estado; ignoran mediciones |

## Construir y editar

Sin iniciar sesión, las visualizaciones funcionan con hasta cuatro qubits; para
más, o para ejecutar en hardware, debes iniciar sesión.

- Hay tres alineaciones: libre, a la izquierda y por capas, que marca el orden
  de ejecución con columnas.
- Puedes seleccionar varias operaciones y **agruparlas** en una operación
  propia, que aparece como una sola caja; también desagruparla o expandir su
  definición sin desagrupar.
- Desde el menú Edit gestionas los registros.
- Arrastrando la operación `if` sobre una puerta le pones una condición clásica,
  y el modificador de control la convierte en una puerta controlada.

Para conservar tu trabajo, descarga el archivo: File → Save file (`.qasm`), y
después Upload `.qasm` file para recuperarlo.

## Construir con OpenQASM

En el editor de código escribes el circuito en OpenQASM 2.0. El archivo empieza
con la versión, incluye la biblioteca estándar de puertas y declara registros
cuánticos y clásicos. Con la palabra `gate` defines puertas propias: un nombre y
los qubits sobre los que actúa, y luego se usa como cualquier otra:

```text
OPENQASM 2.0;
include "qelib1.inc";
qreg q[2];
creg c[2];
gate bell a, b { h a; cx a, b; }
bell q[0], q[1];
measure q -> c;
```

Importado a Qiskit, la puerta `bell` queda como una sola instrucción del
circuito:

```python
import qiskit.qasm2

programa = """OPENQASM 2.0;
include "qelib1.inc";
qreg q[2];
creg c[2];
gate bell a, b { h a; cx a, b; }
bell q[0], q[1];
measure q -> c;
"""
circuito = qiskit.qasm2.loads(programa)
print(len(circuito.data), dict(circuito.count_ops()))
```

```text
3 {'measure': 2, 'bell': 1}
```

Las instrucciones son tres: una `bell` y dos `measure`, una por bit.

## Inspeccionar y ejecutar

El modo inspección simula el circuito capa por capa, para que veas cómo
evoluciona el estado; mientras está activo no se pueden añadir operaciones. La
aleatoriedad de las visualizaciones viene de una semilla, que puedes ver y
cambiar en el menú Edit.

Para ejecutar en hardware: Run circuit, elige un procesador y una instancia, que
depende de tu plan, y el número de disparos. Si no eliges, se envía al
procesador menos ocupado. Los resultados aparecen en la tabla Workloads de IBM
Quantum Platform, con el circuito original y el transpilado, el histograma y el
código.

## El disco de fase

Las visualizaciones necesitan un poco de teoría. El estado de un qubit se puede
escribir con dos números: la probabilidad $p$ de encontrarlo en 1 y una fase
$\varphi$:

$$|\psi\rangle=\sqrt{1-p}\,|0\rangle+e^{i\varphi}\sqrt{p}\,|1\rangle$$

El disco de fase dibuja $p$ como el relleno azul del disco y la fase como una
línea desde el centro hasta el borde. Para varios qubits, el anillo negro indica
la pureza reducida: vale 1 si el qubit no está entrelazado con los demás y baja
hasta 1/2 si lo está al máximo. El disco contiene toda la información de la
esfera de Bloch, y se puede convertir a sus coordenadas:

$$x=2\sqrt{p(1-p)}\cos\varphi\qquad y=2\sqrt{p(1-p)}\sin\varphi\qquad z=1-2p$$

### Antes de ver las vistas, apuesta

Un circuito de dos qubits lleva una Hadamard en cada uno y una puerta CZ. Las
dos Hadamard dejan los cuatro estados con la misma probabilidad. ¿Qué hará la CZ
con esas probabilidades?

<details>
<summary>Resultado</summary>

Nada: las cuatro siguen en 1/4. La CZ cambia la fase de $|11\rangle$, no su
probabilidad.

</details>

## Probabilidades, vector de estado y q-esfera

Tres vistas muestran el estado de todos los qubits juntos:

| Vista            | Muestra                             | Límite   |
| ---------------- | ----------------------------------- | -------- |
| Probabilidades   | $p_k$ de cada estado, sin fases     | 8 qubits |
| Vector de estado | módulo y fase de cada amplitud      | 6 qubits |
| Q-esfera         | nodos: tamaño = $p_k$, color = fase | 5 qubits |

En el circuito H, H, CZ el estado es
$\tfrac12\big(|00\rangle+|01\rangle+|10\rangle-|11\rangle\big)$. La vista de
probabilidades muestra un cuarto para cada estado: la CZ no cambió ninguna
probabilidad. La vista de vector de estado muestra las cuatro amplitudes a 1/2,
pero la de $|11\rangle$ con fase $\pi$: un signo menos, que solo se ve en el
color. Y la q-esfera pone cada estado en una esfera: $|00\rangle$ en el polo
norte, $|11\rangle$ en el sur y los demás en paralelos según cuántos unos
tienen.

**Piensa.** En la vista de vector de estado, ¿qué fase relativa tiene la
amplitud de $|11\rangle$?

<details>
<summary>Respuesta</summary>

$\pi$: $-1=e^{i\pi}$. Su barra tiene la misma altura que las demás, pero otro
color.

</details>

## Glosario de operaciones

Composer agrupa sus operaciones por familias:

| Familia       | Operaciones                                                                         |
| ------------- | ----------------------------------------------------------------------------------- |
| Clásicas      | X (NOT), CX, CCX (Toffoli), SWAP, I                                                 |
| Fase          | Z, S, T, S†, T†, $P(\theta)$, $R_Z(\theta)$; $P(\pi)=Z$, $P(\pi/2)=S$, $P(\pi/4)=T$ |
| Hadamard      | H: $\vert 0\rangle\to\vert +\rangle$, $\vert 1\rangle\to\vert -\rangle$             |
| Cuánticas     | √X, √X†, Y, RX, RY, RXX, RZZ, $U(\theta,\varphi,\lambda)$, RCCX, RC3X               |
| No unitarias  | reset, measure (no reversibles)                                                     |
| Modificadores | control, barrier                                                                    |

$P(\theta)=\begin{pmatrix}1&0\\0&e^{i\theta}\end{pmatrix}$. Las Toffoli
simplificadas RCCX y RC3X son iguales a Toffoli salvo fases relativas.

**Piensa.** ¿Qué ángulo hace que $P(\theta)$ sea la puerta T?

<details>
<summary>Respuesta</summary>

$\pi/4$. Y $S=P(\pi/2)=T^2$, $Z=P(\pi)=S^2$. A T a veces se la llama «puerta
$\pi/8$» porque, salvo una fase global, es $R_Z(\pi/4)$; como puerta de fase es
$P(\pi/4)$.

</details>

## Tu turno

Composer corre en la web, así que aquí escribes el mismo OpenQASM como texto. El
primer ejercicio define una puerta `bell` propia:

```sh
rising pull qiskit/8.7
cd 8.7-programa-bell
rising watch
```

Los otros dos son `qiskit/8.8` (`8.8-programa-fase`, cambiar una `cz` por una
fase controlada `cu1`: las probabilidades no se mueven, pero la amplitud sí) y
`qiskit/8.9` (`8.9-programa-ghz`, una puerta GHZ para cualquier número de
qubits).

## Para pensar

- La vista de probabilidades no muestra fases. ¿En qué situación te engañaría
  mirar solo esa vista? Explícalo con un ejemplo.
- ¿Cuándo preferirías construir un circuito arrastrando puertas y cuándo
  escribiéndolo en código? Piensa en un ejemplo de cada caso.

## Resumen

- Composer construye circuitos arrastrando puertas o escribiendo OpenQASM 2.0.
- El modo inspección muestra la evolución capa por capa.
- Run circuit envía el trabajo a un QPU y los resultados aparecen en Workloads.
- Disco de fase, probabilidades, vector de estado y q-esfera muestran el estado
  desde ángulos distintos.

Para seguir por tu cuenta:

- Abre [Composer](https://quantum.cloud.ibm.com/composer), construye el estado
  de Bell y compara su q-esfera con la del circuito H, H, CZ.
- Escribe en el editor de OpenQASM una puerta propia `ghz a, b, c` y úsala en un
  circuito de tres qubits.
- Guía original:
  [composer](https://quantum.cloud.ibm.com/docs/en/guides/composer).
