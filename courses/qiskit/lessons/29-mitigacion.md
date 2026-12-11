# Mitigación: TREX, ZNE, PEA, PEC y PNA

La mitigación no quita el ruido del dispositivo: ejecuta circuitos relacionados
y combina sus resultados para estimar una expectativa más cercana al valor
ideal. Las herramientas del servicio se enfocan en expectativas de observables,
como la energía de un estado; corregir una distribución de muestras completa
necesita otros métodos y otro criterio de calidad.

Necesitas la lección del panorama: qué distingue suprimir de mitigar.

## TREX corrige sesgo de lectura

TREX significa extinción del error de lectura con twirling. Para estimar una
expectativa de Pauli, intercala una aleatorización de la medición que
diagonaliza el error de lectura.

El servicio aprende factores de escala con circuitos de calibración y los usa
para reducir el sesgo:

$$\text{mediciones de calibración} \to \text{factores de escala} \to \text{expectativa corregida}$$

La calibración es una ejecución adicional: la mitigación mejora el estimador si
el modelo sigue describiendo bien al dispositivo, pero consume tiempo y
disparos.

## ZNE extrapola hacia ruido cero

La extrapolación a ruido cero ejecuta el circuito con varios niveles de ruido.
En el servicio, una forma de amplificarlo es el **plegado digital**: reemplazar
una puerta de dos qubits $U$ por la secuencia $U\,U^\dagger\,U$, que tiene la
misma operación ideal y más puertas físicas.

Se miden expectativas en factores de ruido, por ejemplo 1, 3 y 5, se ajusta una
curva y se estima dónde estaría el resultado en el factor 0. Esa curva depende
de pocos puntos ruidosos: el ajuste puede ser sesgado y no garantiza recuperar
el valor exacto.

### Antes de extrapolar, apuesta

Un caso concreto: un estado GHZ de cuatro qubits, con un 2 % de error
despolarizante en cada CNOT, y el observable $Z_0 Z_3$, cuyo valor ideal es 1.
Medimos con los factores de ruido 1, 3 y 5 y el valor baja:

| Factor de ruido | $\langle Z_0 Z_3 \rangle$ medido |
| --------------- | -------------------------------- |
| 1               | 0,9412                           |
| 3               | 0,8337                           |
| 5               | 0,7386                           |
| 0               | ?                                |

La recta que pasa por esos puntos, ¿qué valor da en el factor 0?

1. Exactamente 1,0000.
2. Cerca de 0,99: se queda corta.
3. Más de 1,05: se pasa.
4. 0,94: igual que sin extrapolar.

```python
import numpy as np

factores = [1, 3, 5]
valores = [0.9412, 0.8337, 0.7386]

recta = np.polyfit(factores, valores, 1)[1]
exponencial = np.exp(np.polyfit(factores, np.log(valores), 1)[1])
print(f"recta: {recta:.4f}")
print(f"exponencial: {exponencial:.4f}")
```

```text
recta: 0.9898
exponencial: 1.0000
```

<details>
<summary>Resultado</summary>

Era la opción 2: la recta da 0,9898, mejor que el 0,94 sin mitigar pero se queda
corta. Con ruido despolarizante cada puerta multiplica el valor por un factor
fijo, así que los puntos siguen una exponencial, $E(c) = E_0\,e^{-\gamma c}$. Y
una exponencial es una recta en el logaritmo: ajustamos `np.log` de los valores
y deshacemos con `np.exp`. Sale exactamente 1 porque este ruido es exactamente
despolarizante; en un QPU real la curva es solo una aproximación. Por eso
conviene elegir el modelo de extrapolación con cuidado.

</details>

## PEA aprende antes de amplificar

PEA mejora la etapa de amplificación de ZNE en tres pasos:

1. **Aprende** un modelo de ruido twirleado para las capas de puertas de dos
   qubits del circuito.
2. **Amplifica** el ruido de forma probabilística usando ese modelo, en vez de
   confiar solo en plegar puertas.
3. **Extrapola** las expectativas a ruido cero, como ZNE.

En el `Estimator` del lado del cliente, el aprendizaje explícito del ruido es un
trabajo separado; en la primitiva antigua, el servicio podía gestionarlo
internamente.

## PEC cancela sesgo con más costo

La cancelación probabilística de errores expresa la operación ideal como una
combinación de circuitos ruidosos que sí se pueden ejecutar. El servicio sortea
esos circuitos con pesos positivos y negativos y combina sus resultados.

La estimación puede ser no sesgada en promedio, pero el costo de muestreo crece
rápidamente con el tamaño de los pesos; para circuitos profundos puede volverse
prohibitivo. Por eso PEC necesita un modelo de ruido de las capas, y limitar el
overhead puede dejar más incertidumbre de la que pediste.

Una cuenta de ejemplo. Un canal despolarizante de un qubit multiplica cada Pauli
por $1-\lambda$ y deja $I$ igual. Para invertirlo, PEC lo escribe como la
combinación de insertar $I$ con peso $a$ o una Pauli con peso $b$:

$$a + 3b = 1, \qquad a - b = \frac{1}{1-\lambda}$$

Un peso sale negativo: por eso hay que muestrear circuitos. Con $\lambda =
0{,}05$, el sobrecoste por puerta $\gamma = |a| + 3|b|$ ya vale 1,0789, y crece
multiplicándose con cada puerta.

## PNA vive en los addons

El panorama oficial también incluye PNA, absorción de ruido propagado. Es una
técnica de _addons_: aprende canales de ruido y absorbe sus inversas en el
observable mediante propagación de Paulis.

| En el servicio           | En el ecosistema de addons         |
| ------------------------ | ---------------------------------- |
| TREX, ZNE, PEA y PEC     | PNA y flujos personalizados        |
| opciones del `Estimator` | control explícito de datos y pasos |

La idea para elegir es gradual: primero prueba las opciones administradas; pasa
a un flujo de addon cuando necesitas controlar explícitamente cómo se aprende o
se propaga el ruido.

**Piensa.** Quieres una estimación que sea no sesgada en promedio, aunque
necesite muchos más disparos. ¿Qué técnica corresponde a esa descripción?

<details>
<summary>Respuesta</summary>

PEC: busca una estimación no sesgada, con un overhead de muestreo que puede ser
grande. TREX se enfoca en el sesgo de lectura y el twirling solo modifica la
estructura del ruido.

</details>

**Piensa.** En ZNE, ¿el factor de ruido 0 se mide directamente en el QPU?

<details>
<summary>Respuesta</summary>

No: no existe una ejecución física sin ruido. El factor 0 se estima extrapolando
desde resultados medidos a varios factores de ruido.

</details>

## Tu turno

Tres ejercicios: hacer ZNE con una recta sobre el GHZ y apostar si llega al
valor ideal, arreglar el ajuste para que sea una exponencial, y escribir los
pesos de PEC para un qubit, con un peso negativo.

```sh
rising pull qiskit/5.16
cd 5.16-zne-lineal
rising watch
```

Los otros dos son `qiskit/5.17` y `qiskit/5.18`.

## Para pensar

- La exponencial dio exactamente 1 en el ejercicio. ¿Por qué eso no te garantiza
  nada en un QPU real?
- PEC no tiene sesgo pero su costo crece muy rápido con la profundidad; ZNE es
  barato pero sesgado. Para tu cadena de Ising con muchos pasos de Trotter,
  ¿cuál probarías primero?

## Resumen

- TREX reduce sesgo de lectura; ZNE extrapola expectativas al factor cero.
- PEA aprende el ruido antes de amplificarlo; PEC usa una mezcla
  cuasi-probabilística y puede ser no sesgada, con un costo que crece rápido con
  la profundidad.
- PNA absorbe ruido aprendido en el observable mediante propagación de Paulis y
  pertenece a los flujos de addons.
- La mitigación ayuda a estimar expectativas, pero su beneficio y su costo
  dependen del circuito.

Para seguir por tu cuenta:

- Compara el costo de factores de ruido `[1, 3, 5]` con el de un solo circuito y
  decide qué overhead tolera tu problema.
- Guía original:
  [error-mitigation-and-suppression-techniques](https://quantum.cloud.ibm.com/docs/en/guides/error-mitigation-and-suppression-techniques).
