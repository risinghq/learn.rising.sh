# Integrar un planeta: la órbita de Kepler

La órbita de un planeta tiene dos cantidades que no cambian: la energía y el
momento angular. Leapfrog las respeta. Euler no.

Necesitas el método leapfrog y saber qué es un vector de posición y de
velocidad.

## La gravedad de un Sol

Un planeta de masa despreciable gira alrededor del Sol. Con unidades en las que
$GM = 1$, la aceleración apunta al Sol y vale uno entre la distancia al
cuadrado:

$$\vec a = -\frac{\vec r}{r^3}$$

La energía suma la cinética y la potencial. El momento angular mezcla posición y
velocidad:

$$E = \tfrac12 v^2 - \frac1r \qquad L = x\,v_y - y\,v_x$$

Ninguna de las dos cambia durante el movimiento. A distancia 1, la órbita
circular tiene velocidad 1 y periodo $2\pi$.

### Antes de integrar, apuesta

Lanzas el planeta desde distancia 1 con velocidad 0,8, perpendicular a la
dirección del Sol. Es menos que la velocidad circular. ¿Qué órbita sigue?

1. Una circunferencia un poco más pequeña.
2. Una elipse; el punto de partida es el más lejano del Sol.
3. Una elipse; el punto de partida es el más cercano al Sol.
4. Una espiral que cae al Sol.

<details>
<summary>Resultado</summary>

La segunda. El planeta va demasiado despacio para mantener el círculo, cae hacia
el Sol, gana velocidad, da la vuelta y regresa al punto de partida. El Sol queda
en un foco de la elipse, no en el centro.

</details>

## El bucle de leapfrog

```python
import math


def aceleracion(x, y):
    r3 = (x * x + y * y) ** 1.5
    return -x / r3, -y / r3


def energia(x, y, vx, vy):
    return 0.5 * (vx * vx + vy * vy) - 1 / math.hypot(x, y)


x, y, vx, vy = 1.0, 0.0, 0.0, 0.8
dt, pasos = 0.01, 1200
E0, L0 = energia(x, y, vx, vy), x * vy - y * vx
ax, ay = aceleracion(x, y)
for _ in range(pasos):
    vx += 0.5 * dt * ax
    vy += 0.5 * dt * ay
    x += dt * vx
    y += dt * vy
    ax, ay = aceleracion(x, y)
    vx += 0.5 * dt * ax
    vy += 0.5 * dt * ay
print(f"error de energía: {energia(x, y, vx, vy) - E0:.1e}")
print(f"momento angular intacto: {abs(x * vy - y * vx - L0) < 1e-12}")
```

```text
error de energía: 4.8e-09
momento angular intacto: True
```

Ahora lo mismo con Euler, con el mismo paso y el mismo número de pasos. Añade
esto al final:

```python
x, y, vx, vy = 1.0, 0.0, 0.0, 0.8
for _ in range(pasos):
    ax, ay = aceleracion(x, y)
    x, y, vx, vy = x + dt * vx, y + dt * vy, vx + dt * ax, vy + dt * ay
print(f"error de energía: {energia(x, y, vx, vy) - E0:.2f}")
print(f"error de momento angular: {x * vy - y * vx - L0:.2f}")
```

```text
error de energía: 0.26
error de momento angular: 0.16
```

El momento angular era 0,8 y ha crecido un 20 %.

## Muévelo

El deslizador cambia la velocidad inicial $v_0$. Las dos curvas usan el mismo
paso, durante el mismo tiempo.

```figure
orbita
```

Con leapfrog las vueltas caen una encima de otra. Con Euler el planeta gana
energía, se aleja un poco más en cada vuelta y la elipse se abre.

## Por qué leapfrog conserva L

**Piensa.** El error de leapfrog en $L$ no es pequeño: es cero, salvo redondeo.
¿Por qué? Mira qué cambia en cada sub-paso.

<details>
<summary>Respuesta</summary>

El momento angular es $\vec r \times \vec v$. El kick suma a $\vec v$ un vector
paralelo a $\vec r$, así que $\vec r \times \Delta\vec v = 0$. El drift suma a
$\vec r$ un vector paralelo a $\vec v$, así que $\Delta\vec r \times \vec v =
0$. Euler cambia las dos cosas a la vez con valores viejos y deja un término
$\Delta t^2\,\vec v \times \vec a \neq 0$.

</details>

## La tercera ley

El periodo depende solo del semieje mayor $a$ de la elipse:

$$T = 2\pi\,a^{3/2} \qquad a = \frac{1}{2 - v_0^2}$$

**Calcula.** Con $v_0 = 0{,}8$, ¿cuánto dura una vuelta?

<details>
<summary>Respuesta</summary>

$a = 1/(2 - 0{,}64) = 0{,}7353$ y $T = 2\pi\,a^{3/2} = 3{,}96$. Con $\Delta t =
0{,}01$ son 396 pasos.

</details>

## Tu turno

Escribe la función que avanza el planeta y comprueba que la energía y el momento
angular se quedan donde estaban.

```sh
rising pull computational-physics/1.5
cd 1.5-orbita
rising watch
```

## Para pensar

Conservar una cantidad es una prueba de la simulación, y también una pista del
método.

- Si no conocieras la solución, ¿cómo usarías $E$ y $L$ para saber si tu
  simulación de una órbita es fiable?
- Leapfrog conserva $L$ para cualquier fuerza que apunte al Sol, valga lo que
  valga. ¿Qué te dice eso sobre lo que comprueba $L$ y lo que no?

## Resumen

- La energía y el momento angular de un planeta no cambian.
- Leapfrog conserva el momento angular exactamente y la energía con un error
  acotado.
- Euler hace crecer los dos, y la órbita se abre en espiral.
- El periodo sale de la tercera ley: $T = 2\pi\,a^{3/2}$.

Para seguir por tu cuenta:

- Lanza el planeta con velocidad 1,2 y dibuja la órbita. ¿Dónde queda ahora el
  punto de salida respecto del Sol?
- Prueba con velocidad $\sqrt2$, la de escape. ¿Qué pasa con la energía y con la
  forma de la órbita?
