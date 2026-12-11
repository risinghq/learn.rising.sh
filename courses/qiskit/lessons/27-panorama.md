# Panorama de la gestión del ruido

Un circuito cuántico define una evolución ideal, pero el dispositivo físico no
la reproduce exactamente. Esta unidad recorre las herramientas para reducir esa
diferencia: supresión, mitigación, aprendizaje del ruido y postselección.

Necesitas saber construir un modelo de ruido en Aer, como en la lección de
`NoiseModel`.

## El resultado ideal y el que medimos

Si el circuito prepara un estado de Bell, en el caso ideal solo medimos `00` o
`11`, con la misma probabilidad. En un computador real también aparecen otros
resultados: el ruido desvió parte de las mediciones.

Gestionar el ruido consiste en reducir esa diferencia. No existe una sola
corrección universal: hay técnicas que cambian cómo se ejecuta el circuito,
otras que combinan varias ejecuciones y otras que descartan muestras
sospechosas.

## ¿De dónde vienen los errores?

El ruido agrupa varios fenómenos físicos y de lectura:

| Origen                | Qué se observa                                    |
| --------------------- | ------------------------------------------------- |
| Puertas               | la operación se desvía de la ideal                |
| Lectura               | se registra otro bit                              |
| Espera                | decoherencia durante intervalos inactivos         |
| Acoplamiento y deriva | qubits vecinos y calibración cambian el resultado |

Las puertas de dos qubits suelen ser especialmente sensibles. Y el dispositivo
cambia con el tiempo: una calibración describe un momento, no una verdad
permanente.

## Cuatro maneras de responder

- **Suprimir**: reducir la acumulación del error durante la ejecución, por
  ejemplo, insertar pulsos en las esperas o aleatorizar las puertas.
- **Mitigar**: ejecutar variantes y combinar sus resultados para estimar uno
  menos sesgado.
- **Aprender**: medir cómo se comporta el dispositivo para guiar una mitigación.
- **Postseleccionar**: descartar las muestras que no pasan ciertos controles.

**Piensa.** Quieres convertir errores coherentes, difíciles de modelar, en un
canal de Pauli más sencillo. ¿Qué técnica se ajusta a esa idea?

<details>
<summary>Respuesta</summary>

El twirling de Pauli: aleatoriza las puertas y adapta la estructura del ruido.
No elimina todas las fuentes de error.

</details>

## Precisión también cuesta

Las técnicas compran calidad con recursos: más variantes suelen significar más
circuitos, más disparos y más tiempo de procesador. Una estimación corregida
puede reducir sesgo, pero no elimina la incertidumbre estadística.

Y hay un límite fundamental: si el circuito ya produce resultados casi
aleatorios por el ruido, ninguna extrapolación puede reconstruir información que
se perdió. Primero conviene diseñar y compilar un circuito razonable: menos
profundidad y menos puertas de dos qubits ayudan antes de mitigar.

### Antes de medir el ruido, apuesta

Pongamos un número al ruido. Preparamos el estado de Bell en un simulador con un
modelo sencillo: cada CNOT tiene un 1 % de error despolarizante y cada lectura
se equivoca un 2 % de las veces. Se miden 4000 disparos. ¿Cuántos serán `01` o
`10`?

1. Ninguno: el circuito es correcto.
2. Unos 40 (1 %).
3. Unos 170 (4 %).
4. Unos 800 (20 %).

```python
from qiskit import QuantumCircuit
from qiskit_aer import AerSimulator
from qiskit_aer.noise import NoiseModel, ReadoutError, depolarizing_error

modelo = NoiseModel()
modelo.add_all_qubit_quantum_error(depolarizing_error(0.01, 2), ["cx"])
modelo.add_all_qubit_readout_error(ReadoutError([[0.98, 0.02], [0.02, 0.98]]))

bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
bell.measure_all()

sim = AerSimulator(noise_model=modelo, seed_simulator=7)
cuentas = sim.run(bell, shots=4000).result().get_counts()
print(dict(sorted(cuentas.items())))
print(f"disparos erróneos: {(cuentas['01'] + cuentas['10']) / 4000:.1%}")
```

```text
{'00': 1912, '01': 79, '10': 94, '11': 1915}
disparos erróneos: 4.3%
```

<details>
<summary>Resultado</summary>

Era la opción 3: salen 173 disparos erróneos, un 4,3 %. No es el 1 % de la CNOT:
se suman el error de la puerta y los de lectura de los dos qubits. Por eso hace
falta toda una unidad sobre el ruido.

</details>

## Simular no es medir el QPU

Una simulación con ruido es útil para experimentar, pero responde una pregunta
distinta. En Aer eliges un modelo y ves cómo ese modelo afecta al circuito. En
un QPU intervienen ruido, calibraciones, deriva y efectos que quizá no incluya
tu simulador.

La simulación sirve para depurar y comparar hipótesis, no para prometer que una
mitigación dará la misma mejora en hardware. Las lecciones siguientes muestran
las herramientas del servicio y cuándo usarlas.

## Tu turno

Tres ejercicios: reproducir el Bell ruidoso y contar sus disparos erróneos,
subir el error de la CNOT hasta que más del 12 % de las muestras salga mal, y
escribir la distancia de variación total entre la distribución medida y la
ideal, la cifra con la que compararás todas las técnicas de esta unidad:

$$\mathrm{TV}(a, b) = \tfrac{1}{2} \sum_x \left| p_a(x) - p_b(x) \right|$$

```sh
rising pull qiskit/5.10
cd 5.10-bell-ruidoso
rising watch
```

Los otros dos son `qiskit/5.11` y `qiskit/5.12`.

## Para pensar

- Con un 1 % de error por CNOT y un 2 % de lectura, el Bell salió con un 4 % de
  disparos erróneos. ¿Qué crees que pasaría con un circuito de 50 CNOT? ¿Qué
  cifra mirarías para saberlo?
- De las cuatro respuestas (suprimir, mitigar, aprender, postseleccionar), ¿cuál
  probarías primero en tu cadena de Ising y por qué?

## Resumen

- El ruido nace en las puertas, la lectura, las esperas y la interacción entre
  qubits; además, deriva con el tiempo.
- Suprimir cambia la ejecución; mitigar combina resultados; aprender caracteriza
  el ruido; postseleccionar filtra muestras.
- Cada técnica agrega costo y ninguna recupera información que el circuito
  perdió por completo.
- Simular con ruido ayuda a explorar, pero no reemplaza una medición en
  hardware.

Para seguir por tu cuenta:

- Toma un circuito que ya conozcas y anota si tu objetivo es mejorar una
  expectativa, una distribución de muestras o el tiempo de espera de un qubit.
- Guía original:
  [error-mitigation-overview](https://quantum.cloud.ibm.com/docs/en/guides/error-mitigation-overview).
