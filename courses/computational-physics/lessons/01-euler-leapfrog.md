# Euler contra leapfrog: por qué la energía se desvía

Dos métodos de coste casi igual integran el mismo oscilador. Uno gana energía en
cada paso y el otro no. La causa cabe en una cuenta de una línea.

Necesitas saber escribir un bucle en Python y recordar qué es la energía de un
muelle.

## El sistema

Una masa colgada de un muelle, con la masa y la constante del muelle iguales a
1:

$$\ddot x = -x$$

Si la sueltas en reposo desde $x = 1$, la solución exacta es $x(t) = \cos(t)$,
$v(t) = -\sin(t)$. Lo que importa aquí es lo que no cambia, la energía:

$$E = \tfrac12 v^2 + \tfrac12 x^2 = \tfrac12$$

Cualquier simulación de este sistema debería mantener $E$ en 0,5.

## El método de Euler

Un ordenador no resuelve la ecuación: avanza en pasos de tamaño $\Delta t$. El
método de Euler es el más directo. La posición avanza con la velocidad actual y
la velocidad cambia con la aceleración actual:

$$x_{n+1} = x_n + v_n\,\Delta t \qquad v_{n+1} = v_n - x_n\,\Delta t$$

```python
dt = 0.1
x, v = 1.0, 0.0
for paso in range(200):
    x, v = x + dt * v, v - dt * x
energia = 0.5 * (x**2 + v**2)
print(f"E = {energia:.3f}")
```

La asignación doble importa: las dos expresiones de la derecha usan los valores
viejos de `x` y `v`.

### Antes de ejecutarlo, apuesta

Con $\Delta t = 0{,}1$ y 200 pasos, el reloj llega a $t = 20$, unas tres
oscilaciones. La energía empezó en 0,5. ¿Cuánto vale al final?

1. 0,5: un método que avanza en el tiempo no crea energía.
2. Un poco menos de 0,5.
3. Entre 0,5 y 1.
4. Más de 1,5.

Elige una y ejecuta el código.

<details>
<summary>Resultado</summary>

Imprime `E = 3.658`, siete veces la energía inicial. Ninguna fuerza empuja la
masa: esa energía la fabrica el método.

</details>

## Muévelo

El deslizador cambia $\Delta t$. El tiempo final no cambia, siempre es 20. Mira
dos cosas: la trayectoria en el plano posición y velocidad, donde el movimiento
exacto es un círculo, y la energía a lo largo del tiempo.

```figure
paso
```

Euler dibuja una espiral que se abre. Con un paso menor se abre más despacio,
pero se sigue abriendo.

## Por qué crece

Sustituye un paso de Euler en la energía:

$$E_{n+1} = \tfrac12\left[(x + v\,\Delta t)^2 + (v - x\,\Delta t)^2\right]$$

Al desarrollar los cuadrados, los términos cruzados $\pm 2xv\,\Delta t$ se
cancelan:

$$E_{n+1} = \tfrac12 (x^2 + v^2)(1 + \Delta t^2) = E_n\,(1 + \Delta t^2)$$

La energía se multiplica en cada paso por el mismo número, mayor que 1. Por
tanto:

$$E_n = E_0\,(1 + \Delta t^2)^n$$

No es un error de redondeo ni un paso mal elegido. Es el método.

**Calcula.** Con $\Delta t = 0{,}1$, ¿por qué número se multiplica la energía
tras 100 pasos?

<details>
<summary>Respuesta</summary>

$(1 + 0{,}1^2)^{100} = 1{,}01^{100} \approx 2{,}70$. Tras 200 pasos el factor es
7,32, y $0{,}5 \cdot 7{,}32 = 3{,}66$, lo que imprimió el código.

</details>

**Piensa.** Reduces $\Delta t$ a la mitad y simulas hasta el mismo tiempo final.
¿La energía de Euler deja de crecer, crece más despacio o crece igual?

<details>
<summary>Respuesta</summary>

Crece más despacio, pero no se detiene. Con $n = t/\Delta t$ pasos,

$$(1 + \Delta t^2)^{t/\Delta t} \approx e^{\,t\,\Delta t}$$

La mitad de paso reduce el exponente a la mitad: en $t = 20$ la energía baja de
3,7 a 1,4. Cuesta el doble de pasos y el problema sigue ahí.

</details>

## Leapfrog

Leapfrog (salto de rana) cuesta casi lo mismo y divide cada paso en tres:

1. **kick**: medio paso de velocidad, $v \leftarrow v + \tfrac12\,a(x)\,\Delta
   t$
2. **drift**: un paso entero de posición, $x \leftarrow x + v\,\Delta t$
3. **kick**: otro medio paso de velocidad, con la aceleración en la posición
   nueva

La aceleración del tercer punto es la del primer punto del paso siguiente, así
que en un problema real se calcula una sola vez por paso, igual que en Euler.

```python
dt = 0.1
x, v = 1.0, 0.0
energias = []
for paso in range(200):
    v -= 0.5 * dt * x
    x += dt * v
    v -= 0.5 * dt * x
    energias.append(0.5 * (x**2 + v**2))
print(f"E mínima = {min(energias):.4f}")
print(f"E máxima = {max(energias):.4f}")
```

```text
E mínima = 0.4988
E máxima = 0.5000
```

La energía ya no crece: oscila un poco por debajo de 0,5 y vuelve. En la figura
de arriba, leapfrog recorre casi el mismo círculo que la solución exacta, vuelta
tras vuelta.

La razón es que leapfrog conserva exactamente una cantidad muy parecida a la
energía:

$$\tilde E = \tfrac12 v^2 + \tfrac12\left(1 - \tfrac{\Delta t^2}{4}\right) x^2$$

Sus puntos están sobre una elipse apenas achatada que se cierra sobre sí misma.
Por eso $E$ no puede escaparse. Puedes comprobarlo añadiendo $\tilde E$ al bucle
de arriba.

## Tu turno

Dos ejercicios, en tu editor y en tu máquina. En una terminal:

```sh
rising pull computational-physics/1.1
cd 1.1-leapfrog
rising watch
```

`rising watch` comprueba tu archivo cada vez que lo guardas. En el primero
escribes un paso de leapfrog. En el segundo, `computational-physics/1.2`,
arreglas un Euler que no crece como debe.

## Para pensar

Un método no solo se equivoca: se equivoca en una dirección.

- Euler y leapfrog cuestan casi lo mismo por paso. ¿Qué mirarías para elegir en
  una simulación de millones de pasos?
- Leapfrog también cambia la energía. ¿Qué diferencia hay entre un error que
  oscila y uno que se acumula?

## Resumen

- Euler multiplica la energía del oscilador por $1 + \Delta t^2$ en cada paso:
  crece sin parar.
- Leapfrog alterna medio paso de velocidad, un paso de posición y medio paso de
  velocidad.
- Su energía oscila un poco, pero no se escapa.
- Un método se elige por lo que conserva, no solo por su precisión en un paso.

Para seguir por tu cuenta:

- Repite el experimento de Euler con $\Delta t = 0{,}01$ y comprueba que la
  energía en $t = 20$ concuerda con $0{,}5\,e^{0{,}01 \cdot 20}$.
- Cambia el oscilador a $a = -4x$ y busca la energía que se conserva.
