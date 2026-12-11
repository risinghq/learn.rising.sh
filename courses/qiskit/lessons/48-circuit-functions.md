# Funciones de circuito

Las funciones de circuito sustituyen a las primitivas: reciben PUBs y se
encargan de transpilar, suprimir y mitigar. Hay cuatro en el catálogo. Vas a
compararlas, a medir lo que cuesta pedir precisión y a elegir cuál conviene a
cada circuito.

Necesitas recordar qué es un PUB, `Estimator`, `Sampler` y la mitigación de la
unidad anterior.

## Cuatro funciones de circuito

| Función                | Proveedor        | Mejor para                                                |
| ---------------------- | ---------------- | --------------------------------------------------------- |
| TEM                    | Algorithmiq      | observables de bajo peso, circuitos sin bucles            |
| QESEM                  | Qedma            | puertas fraccionales, observables de alto peso, sin sesgo |
| Performance Management | Q-CTRL           | circuitos paramétricos o profundos, muchas ejecuciones    |
| Orbit                  | Quantum Elements | tiempos ociosos, circuitos dinámicos, corrección          |

## TEM, de Algorithmiq

TEM, mitigación de errores con redes de tensores, mitiga el ruido por completo
en el posprocesamiento clásico. Mide el circuito con una medición
informacionalmente completa y construye una red de tensores que representa la
inversa del canal de ruido global.

- Sobrecosto de mediciones óptimo según las cotas teóricas.
- No añade circuitos extra al QPU.
- Muchos observables con los mismos datos.
- Mitigación de lectura incluida.

Se llama con PUBs, el backend y opciones como la precisión deseada:

```python no-run
tem = catalog.load("algorithmiq/tem")
pub = (qc, [SparsePauliOp("IYX")])
job = tem.run(pubs=[pub], backend_name="ibm_marrakesh", options={"default_precision": 0.02})
```

## QESEM, de Qedma

QESEM produce estimaciones sin sesgo, con garantías teóricas, hasta la precisión
que pidas. Para ello caracteriza el dispositivo para tu circuito, transpila
teniendo en cuenta el ruido y aplica supresión y mitigación.

### Antes de QESEM, apuesta

QESEM te deja elegir la precisión: el error máximo de tu estimación. Con un
error de $0{,}02$ el trabajo tarda diez minutos de QPU. Si pides la mitad del
error, $0{,}01$, ¿cuánto tarda?

| Error pedido | Tiempo de QPU |
| ------------ | ------------- |
| $0{,}02$     | 10 min        |
| $0{,}01$     | ?             |

<details>
<summary>Resultado</summary>

El cuádruple, unos 40 minutos. El sobrecosto de QPU crece con el inverso del
cuadrado de la precisión, así que la mitad del error cuesta cuatro veces más.

</details>

Su modelo de costo es, aproximadamente:

$$T_{QPU} \approx a\,\frac{e^{\alpha\,IF \cdot V_a}}{\epsilon^2} + b$$

donde $V_a$ es el volumen activo del circuito (las puertas de dos qubits que
afectan al observable), $IF$ la infidelidad de las puertas nativas y $\epsilon$
la precisión pedida. Crece con $1/\epsilon^2$ y de forma exponencial con el
volumen activo. En el código, `alfa` agrupa $\alpha \cdot IF$:

```python
import math


def tiempo_qpu(eps, va, a=0.004, alfa=0.35, b=60.0):
    return a * math.exp(alfa * va) / eps**2 + b


va = 10
for eps in (0.02, 0.01):
    t = tiempo_qpu(eps, va)
    print(f"eps={eps}: {t:.0f} s en total, {t - 60:.0f} s de parte variable")
```

```text
eps=0.02: 391 s en total, 331 s de parte variable
eps=0.01: 1385 s en total, 1325 s de parte variable
```

La parte variable se multiplicó por cuatro al pedir la mitad de error. Los
deslizadores muestran el costo completo: mueve $\epsilon$ y el volumen activo.

```figure
48-circuit-functions
```

Por eso QESEM tiene un modo para estimar el tiempo antes de gastar:
`estimate_time_only`. Con un backend simulado, como `fake_fez`, no gasta QPU.

```python no-run
job = qesem.run(
    pubs=[(circ, [avg_magnetization])],
    options={"estimate_time_only": "empirical"},
    backend_name="fake_fez",
)
job.result()[0].metadata["time_estimation_sec"]
```

## Performance Management, de Q-CTRL

Performance Management, de Fire Opal, aplica automáticamente supresión de
errores guiada por IA, sin configuración. No añade tiempo de QPU ni qubits
extra: a diferencia de la mitigación, evita que los errores ocurran.

Ofrece dos primitivas, Sampler y Estimator, compatibles con las de IBM: solo
cambias quién las ejecuta.

```python no-run
perf_mgmt = catalog.load("q-ctrl/performance-management")
job = perf_mgmt.run(primitive="estimator", pubs=estimator_pubs, backend_name="ibm_fez")
job = perf_mgmt.run(primitive="sampler", pubs=sampler_pubs, backend_name="ibm_fez")
```

En sus pruebas en Fez, dos ejemplos con éxito total:

| Ejemplo            | Qubits | Éxito |
| ------------------ | ------ | ----- |
| Bernstein-Vazirani | 50     | 100 % |
| QFT                | 30     | 100 % |

## Orbit, de Quantum Elements

Orbit combina tres técnicas: transpilación optimizada, desacoplamiento dinámico
y mitigación de errores de lectura. Brilla en circuitos con periodos ociosos,
como los dinámicos con mediciones a mitad del circuito o la corrección de
errores.

No es una caja negra: puedes activar o desactivar cada componente y comparar
configuraciones. Por ejemplo, el mismo circuito en modo `raw`, sin Orbit, como
referencia, y en modo `orbit`:

```python no-run
orbit = catalog.load("quantum-elements/orbit")
job = orbit.run(
    primitive="sampler",
    pubs=pubs,
    backend_name="ibm_kingston",
    options={"pub_options": [{"mode": "raw"}, {"mode": "orbit"}]},
)
```

En una transformada de Fourier dinámica de diez qubits, la fidelidad pasó de un
2 % a cerca de un 55 %.

**Piensa.** Necesitas un valor esperado sin sesgo con una precisión garantizada,
y quieres saber antes cuánto tiempo de QPU costará. ¿Qué función encaja mejor?

<details>
<summary>Respuesta</summary>

QESEM: da resultados sin sesgo con precisión elegida, y su modo
`estimate_time_only` estima el tiempo de QPU antes de ejecutar. Orbit y
Performance Management suprimen errores, pero no garantizan sesgo cero ni
estiman tiempos.

</details>

## Tu turno

Tres ejercicios sobre el costo de pedir precisión: un barrido que mide la
dispersión de un estimador para varias precisiones, la corrección del exponente
en la fórmula de tiempo de QPU y la función inversa `precision_alcanzable`.

```sh
rising pull qiskit/7.10
cd 7.10-barrido-precision
rising watch
```

Los otros dos son `qiskit/7.11` y `qiskit/7.12`.

## Para pensar

- Si el costo crece con el inverso del cuadrado de la precisión, ¿cómo
  decidirías qué error te puedes permitir en un experimento con presupuesto de
  QPU limitado?
- Tienes un circuito de Trotter profundo y un observable de alto peso. ¿Qué
  función de circuito elegirías y por qué?

## Resumen

- TEM (Algorithmiq): mitigación en posprocesamiento con redes de tensores y
  medidas IC.
- QESEM (Qedma): valores sin sesgo con precisión garantizada · estimación de
  tiempo previa · costo $\propto e^{\alpha\,V_a}/\epsilon^2$.
- Performance Management (Q-CTRL): supresión automática con IA · `sampler` y
  `estimator`.
- Orbit (Quantum Elements): transpilación, desacoplamiento dinámico y mitigación
  de lectura · modos `raw`/`orbit`.

Para seguir por tu cuenta:

- Lee la sección de benchmarks de cada función y anota qué tamaño de circuito
  manejan.
- Si tienes acceso, compara en un mismo circuito el resultado de `Estimator` con
  `resilience_level=2` y el de una función de circuito.
- Guías originales:
  [algorithmiq-tem](https://quantum.cloud.ibm.com/docs/en/guides/algorithmiq-tem),
  [qedma-qesem](https://quantum.cloud.ibm.com/docs/en/guides/qedma-qesem),
  [q-ctrl-performance-management](https://quantum.cloud.ibm.com/docs/en/guides/q-ctrl-performance-management)
  y
  [quantum-elements-orbit](https://quantum.cloud.ibm.com/docs/en/guides/quantum-elements-orbit).
