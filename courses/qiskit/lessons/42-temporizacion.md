# La temporización de un circuito

Cuánto tarda cada instrucción en un procesador, en qué orden se solapan y cuándo
ocurren las operaciones invisibles de un circuito dinámico: eso es la
temporización. Vas a pedir los datos reales al servicio y a interpretarlos.

Necesitas conocer los circuitos ISA programados y `backend.target`, de las
unidades anteriores.

## Por qué pedirla al servicio

`timeline.draw()` dibuja los tiempos de un circuito programado y para circuitos
estáticos funciona bien. Pero para los dinámicos no es exacto: hay operaciones
implícitas, como difundir resultados o decidir una rama, que Qiskit no conoce.
Por eso el servicio puede devolver la programación real que usó. Es una función
experimental, solo para trabajos de `Sampler`. Y ojo: el tiempo total de
circuito que devuelve no es el que se usa para facturar.

## Pedir los datos

Se activa con una opción experimental del `Sampler`, y los datos en bruto llegan
en la metadata de cada PUB, bajo `compilation.scheduler_timing`:

```python no-run
from qiskit_ibm_runtime.executor_sampler import Sampler

sampler = Sampler(backend)
sampler.options.execution.scheduler_timing = True
result = sampler.run([isa_circuit]).result()
timing = result[0].metadata["compilation"]["scheduler_timing"]["timing"]
```

## Los datos en bruto

### Antes de leerlos, apuesta

El circuito tiene una `rz`, una `sx` y una medición sobre el mismo qubit. La
`sx` dura 9 `dt` y la medición 64. ¿Cuánto crees que dura la `rz`?

<details>
<summary>Resultado</summary>

Cero: la `rz` es un cambio de fase que el control calcula sin pulso, y por eso
aparece con el tipo `shift_phase`.

</details>

```text
main,rz_0,Qubit 0,1393,0,shift_phase
main,sx_0,Qubit 0,1393,9,play
main,measure_0,Qubit 0,1402,64,play
main,measure_0,AWGR0_0,1523,325,capture
```

Cada línea describe una instrucción en un canal, con seis campos separados por
comas:

| Campo       | Ejemplo                                 |
| ----------- | --------------------------------------- |
| rama        | `main` · la rama then o else de un `if` |
| instrucción | `sx_0` (la `sx` del qubit 0)            |
| canal       | `Qubit 0` · `AWGR0_0` (lectura)         |
| inicio      | `1393`, en `dt`                         |
| duración    | `9`, en `dt`                            |
| pulso       | `play` · `capture` · `shift_phase`      |

El canal `Qubit x` es el canal de control del qubit `x` y `AWGRx_y` el generador
de formas de onda de lectura. El tipo de pulso dice qué hace la línea: `play`
aplica un pulso de control, `capture` registra el estado y `shift_phase` cambia
la fase sin duración. `backend.dt` da el valor de un `dt` en segundos.

## El equivalente en local

Sin servicio, la versión casera de estos datos son los tiempos de inicio que
deja la programación en el circuito ISA: `isa.op_start_times` tiene un valor en
`dt` por instrucción, en el orden de `isa.data`. Las duraciones vienen del
`Target` del backend, en segundos.

```python
from qiskit import QuantumCircuit
from qiskit.providers.fake_provider import GenericBackendV2
from qiskit.transpiler import generate_preset_pass_manager

qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
qc.measure_all()
backend = GenericBackendV2(5, basis_gates=["cz", "rz", "sx", "x", "measure", "delay"], seed=1)
isa = generate_preset_pass_manager(3, backend=backend, scheduling_method="alap").run(qc)
for inst, inicio in zip(isa.data, isa.op_start_times):
    if inst.operation.name == "measure":
        q = isa.find_bit(inst.qubits[0]).index
        dur = backend.target["measure"][(q,)].duration
        print(q, inicio, round(dur / backend.dt))
```

```text
0 5761 3241
1 2537 6465
```

Cada medición indica su qubit físico, su inicio en `dt` y su duración, también
en `dt`. El orden depende del calendario de cada qubit: aquí la del qubit 1
empieza antes y dura más.

## Visualizar los datos del servicio

Desde la 0.43, `draw_circuit_schedule_timing` convierte los datos en bruto en
una figura interactiva. Puedes filtrar canales, ocultar los de lectura o las
barreras, y guardarla como HTML.

```python no-run
from qiskit_ibm_runtime.visualization import draw_circuit_schedule_timing

fig = draw_circuit_schedule_timing(
    circuit_schedule=timing,
    included_channels=None,
    filter_readout_channels=False,
    filter_barriers=False,
    width=1000,
)
fig.write_html("scheduler_timing.html")
```

El eje horizontal es el tiempo en `dt` y el vertical, los canales. Además de los
de qubits y de lectura aparecen el canal de recepción, una instrucción en todos
los canales que participan en una comunicación, y el _Hub_, que controla las
difusiones: en un circuito dinámico es donde se ve el costo de decidir.

**Piensa.** ¿Qué describe esta línea?

```text
main,sx_0,Qubit 0,1393,9,play
```

<details>
<summary>Respuesta</summary>

En la rama principal, la `sx` del qubit 0 usa el canal de control `Qubit 0`,
empieza en el instante 1393, dura 9 `dt` y se realiza con un pulso `play`.

</details>

## Tu turno

Tres ejercicios: convertir las líneas de temporización en registros, calcular
los finales de cada instrucción y el intervalo total en nanosegundos con
`backend.dt`, y devolver la programación de un circuito ISA local con
`op_start_times`.

```sh
rising pull qiskit/6.28
cd 6.28-leer-lineas
rising watch
```

Los otros dos son `qiskit/6.29` y `qiskit/6.30`.

## Para pensar

- El tiempo reportado no es el facturado. ¿Qué diferencia hay entre el tiempo
  que ocupa tu circuito en el calendario y el tiempo que el QPU está bloqueado
  para ti?
- El canal Hub aparece en los circuitos dinámicos. ¿Qué costo hace visible que
  un dibujo de `timeline` no muestra?

## Resumen

- Para circuitos dinámicos, el dibujo de tiempos de Qiskit no es exacto: el
  servicio devuelve la programación real.
- `Sampler`: `options.execution.scheduler_timing = True` y los datos llegan en
  `metadata["compilation"]["scheduler_timing"]["timing"]`.
- Cada línea trae rama, instrucción, canal, inicio, duración y tipo de pulso;
  todo en `dt`, que `backend.dt` pasa a segundos.
- En local, `isa.op_start_times` y las duraciones del `Target` hacen el mismo
  papel.
- `draw_circuit_schedule_timing` dibuja la figura interactiva; el tiempo total
  no es el que se factura.

Para seguir por tu cuenta:

- Con una cuenta, ejecuta un circuito dinámico con `scheduler_timing` y busca en
  la figura el canal Hub durante el `if`.
- Guía original:
  [qiskit-runtime-circuit-timing](https://quantum.cloud.ibm.com/docs/en/guides/qiskit-runtime-circuit-timing).
