# Repaso: cuándo fiarte de una simulación

Tres preguntas rápidas sobre la unidad y después una pregunta del proyecto
Ising: hasta qué instante una simulación con ruido sigue a la curva exacta.

Necesitas las cuatro lecciones anteriores de la unidad.

## Tres preguntas rápidas

**Piensa.** Quieres la magnetización de una cadena de espines en un instante, es
decir, el valor esperado de un observable. ¿Qué primitiva usas?

<details>
<summary>Respuesta</summary>

`Estimator`: devuelve valores esperados directamente. `Sampler` devuelve cadenas
de bits, no valores esperados.

</details>

**Calcula.** Un circuito tiene 20 puertas `cx` y cada una se ensucia con
probabilidad $p = 0{,}02$. ¿Qué probabilidad hay, de 0 a 1, de que ningún error
ocurra?

<details>
<summary>Respuesta</summary>

$(1 - 0{,}02)^{20} = 0{,}98^{20} \approx 0{,}668$. Cada puerta ruidosa
multiplica la supervivencia por $1 - p$.

</details>

**Piensa.** Tu circuito tiene 40 qubits, usa solo `h`, `s` y `cx`, y luego mide.
¿Qué método de `AerSimulator` usas: `statevector`, `stabilizer` o
`density_matrix`?

<details>
<summary>Respuesta</summary>

`stabilizer`. El circuito es de Clifford y se simula con el formalismo
estabilizador, sin guardar $2^{40}$ amplitudes. `statevector` no cabe en la
memoria de un equipo normal, y `density_matrix` necesita aún más.

</details>

## Tu turno

La pregunta del proyecto Ising. Simulaste la magnetización con ruido y sin
ruido. Para saber cuántos pasos pedirle a un QPU necesitas el instante en que la
versión ruidosa se aleja demasiado de la exacta: el primer tiempo en que la
diferencia supera una tolerancia.

```sh
rising pull qiskit/3.13
cd 3.13-tiempo-de-validez
rising watch
```

## Para pensar

- Sobre la misma curva ruidosa, ¿una tolerancia de 0,02 o una de 0,1 aguanta más
  pasos? ¿Qué tolerancia elegirías para el experimento?
- El tiempo de validez te dice hasta cuándo la simulación con ruido aproxima a
  la exacta. ¿Qué te dice sobre el QPU real?

## Resumen

- `Estimator` da valores esperados; `Sampler`, cadenas de bits.
- Cada puerta ruidosa multiplica la supervivencia: $(1 - p)^{n}$.
- El método `stabilizer` simula circuitos de Clifford con muchos qubits.
- `tiempo_de_validez` marca hasta cuándo te puedes fiar de una simulación con
  ruido.

Para seguir por tu cuenta:

- Calcula `tiempo_de_validez` para tolerancias de 0,02, 0,05 y 0,1 sobre la
  misma curva ruidosa. ¿Cómo cambia el instante?
