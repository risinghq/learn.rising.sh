# El péndulo: cuando el periodo sí depende de la amplitud

Para ángulos pequeños, un péndulo tarda siempre lo mismo. Con ángulos grandes
no. Vas a medir cuánto cambia, con el mismo leapfrog de la lección anterior.

Necesitas el método leapfrog y saber escribir una función en Python.

## El sistema

Con la longitud y la gravedad iguales a 1, el ángulo $\theta$ del péndulo cumple

$$\ddot\theta = -\sin\theta$$

Cuando $\theta$ es pequeño, $\sin\theta \approx \theta$ y queda el oscilador de
la lección anterior, con periodo $T = 2\pi$ para cualquier amplitud. Para esta
ecuación completa no hay una solución con funciones elementales. Hay que
integrar.

### Antes de medir, apuesta

Sueltas el péndulo en reposo desde 90°. Comparado con $2\pi$, ¿su periodo es
igual, más corto o más largo? ¿Cuánto?

<details>
<summary>Resultado</summary>

Es más largo: un 18 % más que $2\pi$. Lejos de la vertical, $\sin\theta$ es
menor que $\theta$: la fuerza que devuelve la masa es más débil que la del
muelle, y el viaje dura más.

</details>

## Muévelo

El deslizador cambia el ángulo inicial $\theta_0$. La curva a trazos es la
solución de ángulos pequeños, $\cos(t)$.

```figure
pendulo
```

Con 5° las dos curvas coinciden. Con 90° se separan antes de la segunda
oscilación. Cerca de 180° la curva deja de parecer un coseno: el péndulo pasa
mucho tiempo casi arriba y cruza abajo deprisa.

## Medir el periodo

Suelta el péndulo y anota cuándo cruza la vertical. Ese instante es un cuarto de
periodo. El paso casi nunca cae justo en el cruce, así que se interpola entre
los dos puntos que lo rodean.

```python
import math


def periodo(theta0, dt=0.001):
    theta, omega, t = theta0, 0.0, 0.0
    while True:
        omega -= 0.5 * dt * math.sin(theta)
        nuevo = theta + dt * omega
        omega -= 0.5 * dt * math.sin(nuevo)
        t += dt
        if nuevo <= 0:
            cruce = t - dt + dt * theta / (theta - nuevo)
            return 4 * cruce
        theta = nuevo


for grados in (5, 30, 90, 150, 175):
    T = periodo(math.radians(grados))
    print(f"{grados:>3}°  T = {T:.4f}  T/2π = {T / (2 * math.pi):.4f}")
```

```text
  5°  T = 6.2862  T/2π = 1.0005
 30°  T = 6.3926  T/2π = 1.0174
 90°  T = 7.4163  T/2π = 1.1803
150°  T = 11.0723  T/2π = 1.7622
175°  T = 18.0809  T/2π = 2.8777
```

**Piensa.** ¿Qué le pasa al periodo cuando la amplitud tiende a 180°? ¿Tiende a
un valor finito?

<details>
<summary>Respuesta</summary>

Crece sin límite. En 180° el péndulo está en equilibrio inestable: la fuerza es
$-\sin\pi = 0$. Cuanto más cerca de arriba lo sueltas, más tarda en despegar. El
periodo crece como un logaritmo y diverge.

</details>

## Una corrección sencilla

Para amplitudes moderadas, un desarrollo en serie da

$$T \approx 2\pi\left(1 + \frac{\theta_0^2}{16}\right)$$

**Calcula.** Según esta fórmula, ¿cuánto vale $T/2\pi$ para $\theta_0 = 1$ rad?

<details>
<summary>Respuesta</summary>

$1 + 1/16 = 1{,}0625$. La integración da 1,0663: la corrección acierta con un
error del 0,4 %.

</details>

## Tu turno

Dos ejercicios. En el primero escribes `periodo`. En el segundo arreglas una
versión que da casi $2\pi$ con cualquier amplitud.

```sh
rising pull computational-physics/1.3
cd 1.3-periodo
rising watch
```

El segundo es `computational-physics/1.4`.

## Para pensar

Una aproximación buena en un punto puede ser mala lejos de él.

- Un reloj de péndulo pasa de oscilar 5° a 30° por el desgaste. ¿Adelanta o
  atrasa? Usa la tabla.
- Has medido con un método de segundo orden y un paso de 0,001. ¿Cómo
  comprobarías que el paso es suficientemente pequeño?

## Resumen

- Con ángulos pequeños el periodo vale $2\pi$, sea cual sea la amplitud.
- Fuera de ese límite crece con la amplitud: un 18 % más a 90°.
- Cerca de 180° se dispara.
- Se mide hasta el primer cruce de la vertical, interpolando entre dos pasos.

Para seguir por tu cuenta:

- Mide el periodo con $\Delta t = 0{,}01$ y con $\Delta t = 0{,}0001$ y
  comprueba cuántas cifras coinciden.
- Compara la integración con la fórmula exacta $T = 2\pi / \mathrm{AGM}(1,
  \cos(\theta_0/2))$, donde AGM es la media aritmético-geométrica.
