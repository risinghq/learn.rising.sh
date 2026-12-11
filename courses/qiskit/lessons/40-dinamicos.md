# Circuitos dinámicos en el hardware de IBM

Sabes escribir circuitos con `if`, `switch`, `for` y `while`. Ahora, qué parte
de eso ejecuta un procesador real, con qué instrucciones y bajo qué límites.

Necesitas conocer las construcciones de control clásico de la lección anterior.

## Lo que el hardware admite

En los QPUs de IBM, por ahora, solo se ejecuta la instrucción `if`, con su
`else`. Y hay un costo: medir a mitad del circuito y procesar la lógica clásica
suele tardar más que una puerta de dos qubits, tiempo que puede anular la
ventaja de un circuito menos profundo.

| Construcción       | En QPUs de IBM |
| ------------------ | -------------- |
| `if_test` / `else` | sí             |
| `switch`           | no             |
| `for_loop`         | no             |
| `while_loop`       | no             |

Para ver qué procesadores admiten circuitos dinámicos se filtra el servicio:

```python no-run
service.backends(dynamic_circuits=True)
```

## Medir a mitad del circuito

Una medición intermedia tiene otras necesidades que una final: su duración
importa, porque mientras dura, los demás qubits esperan. Desde la versión 0.43
del cliente existe `MidCircuitMeasure`, optimizada para medir a mitad del
circuito. Se añade con `append`.

```python
from qiskit import QuantumCircuit
from qiskit_ibm_runtime.circuit import MidCircuitMeasure

circ = QuantumCircuit(2, 2)
circ.x(0)
circ.append(MidCircuitMeasure(), [0], [0])
print(circ.count_ops())
```

```text
OrderedDict({'x': 1, 'measure_2': 1})
```

Corresponde a la instrucción `measure_2` del backend, que no todos los
procesadores tienen: se busca en `backend.target` o en `supported_instructions`.
Y recuerda: hace falta al menos un registro clásico, y `Estimator` ignora las
mediciones.

## `store` en hardware

Desde la 0.47 puedes usar `store` en hardware para guardar una expresión clásica
que reutilizas. Un detalle importante: el valor guardado solo vive en la memoria
durante la ejecución. No se copia al resultado. Si guardas un registro en
`temp`, el `if` funciona como esperas, pero al terminar, `temp` aparece en cero
en los datos que recibes.

```python no-run
qc.store(temp, creg)
with qc.if_test((temp, 0b001)):  # funciona durante la ejecución
    ...
job.result()[0].data.temp  # vale 0: no se devuelve
```

## Límites

La electrónica de control tiene poca memoria, así que hay un límite de
instrucciones `if`. Lo que cuenta son las _difusiones_: cada vez que datos de
medición nuevos se envían a la lógica de control para evaluar una condición.

```python no-run
c0 = ClassicalRegister(3)
c1 = ClassicalRegister(5)
with circuit.if_test((c0, 1)):
    ...  # difusión 1: 3 bits
with circuit.if_test((c0, 3)):
    ...  # misma difusión (c0 no cambió)
with circuit.if_test((c1[2], 1)):
    ...  # difusión 2: 1 bit
```

Dos `if` sobre el mismo registro, sin medir en medio, son una sola difusión.
Como referencia: difundiendo 60 bits cada vez caben unas 300 difusiones por
trabajo; difundiendo un solo bit, unas 2400.

Otras restricciones:

| Restricción                  | Ejemplo                                                               |
| ---------------------------- | --------------------------------------------------------------------- |
| operando ≤ 32 bits           | `if_test((cr, 15))` con `cr` de 50 bits no · `if_test((cr[5], 1))` sí |
| sin anidar                   | `if` dentro de `if` no                                                |
| sin reset ni medición dentro | `with if_test(...): qc.measure(...)` no                               |
| sin aritmética               | sumar registros no                                                    |

Y si envías OpenQASM 3, solo valen instrucciones que Qiskit pueda cargar.

**Piensa.** Un `if_test` sobre un registro `cr` de dos bits, condición
`(cr, 0b11)`, con una `x` dentro. ¿Se ejecuta en el hardware?

<details>
<summary>Respuesta</summary>

Sí: es un `if` sencillo, el operando tiene 2 bits (menos de 32) y dentro solo
hay una puerta.

</details>

## La corrección, otra vez

El circuito dinámico por excelencia: superposición con una Hadamard, medición en
el bit 0, una X si salió 1 y una segunda medición en el bit 1.

### Antes de ejecutar, apuesta

¿Qué vas a ver en la segunda medición, la que viene después de la corrección?

<details>
<summary>Resultado</summary>

Cero siempre. Cuando la primera medición dio 1, la X devolvió el qubit a 0;
cuando dio 0, ya estaba. Es lo que el hardware calcula en tiempo real, y la
razón de ser de los circuitos dinámicos.

</details>

```python
from qiskit import QuantumCircuit
from qiskit.result import marginal_counts
from qiskit_aer import AerSimulator

qc = QuantumCircuit(1, 2)
qc.h(0)
qc.measure(0, 0)
with qc.if_test((qc.clbits[0], 1)):
    qc.x(0)
qc.measure(0, 1)
counts = AerSimulator(seed_simulator=7).run(qc, shots=1000).result().get_counts()
print(counts)
print(marginal_counts(counts, [1]))
```

```text
{'00': 499, '01': 501}
{'0': 1000}
```

La primera línea tiene los dos bits de cada disparo; el de la derecha es la
primera medición, aleatoria. La segunda línea, con `marginal_counts`, se queda
solo con el bit 1: mil veces cero.

## Valores esperados con circuitos dinámicos

`Estimator` no admite circuitos dinámicos. Para obtener valores esperados se usa
`Sampler` y se hace a mano el trabajo del `Estimator`:

1. Agrupar los términos de los observables en conjuntos que conmutan qubit a
   qubit, por ejemplo con `PauliList.group_qubit_wise_commuting()`.
2. Ejecutar un circuito de cambio de base por grupo.
3. Calcular los valores esperados de cada grupo con
   `BitArray.expectation_values()` y sumarlos.

## Tu turno

Tres ejercicios: construir una corrección que deje la segunda medición en cero,
concentrar dos condiciones en un registro de dos bits con un único `if` y
escribir la función que decide si un circuito respeta los límites del hardware.

```sh
rising pull qiskit/6.22
cd 6.22-correccion-dinamica
rising watch
```

Los otros dos son `qiskit/6.23` y `qiskit/6.24`.

## Para pensar

- Medir a mitad de circuito y difundir el resultado cuesta tiempo de ejecución.
  ¿Cuándo compensa un `if` frente a un circuito más profundo sin decisiones?
- `store` no devuelve su valor. ¿Qué consecuencia tiene eso al depurar un
  circuito dinámico?

## Resumen

- En hardware de IBM solo `if` (con `else`): no `for`, `while` ni `switch`.
- `MidCircuitMeasure` (`measure_2`) mide a mitad de circuito con menos
  sobrecarga.
- Límites: difusiones contadas por trabajo, máximo 32 bits por operando, sin
  anidar, sin reset ni medición dentro del `if`, sin aritmética.
- `store` solo vive durante la ejecución; no llega al resultado.
- Para valores esperados con circuitos dinámicos: `Sampler`, agrupación de
  observables y `expectation_values`.

Para seguir por tu cuenta:

- Reescribe con un único `if` y un registro de dos bits un circuito que tenga
  dos `if` anidados.
- Guía original:
  [execute-dynamic-circuits](https://quantum.cloud.ibm.com/docs/en/guides/execute-dynamic-circuits).
