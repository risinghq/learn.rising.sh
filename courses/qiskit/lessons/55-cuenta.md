# Cuenta de IBM Cloud, planes y credenciales

Para ejecutar en los procesadores de IBM necesitas una cuenta de IBM Cloud. Esta
página cubre las piezas del acceso, cómo guardar las credenciales de forma
segura y los planes, con su forma de limitar el gasto.

Puedes leerla entera sin cuenta: los bloques que hablan con el servicio están
marcados `no-run`.

## Las piezas del acceso

Dentro de la cuenta creas **instancias**: cada una da acceso a los servicios
cuánticos y se identifica con un **CRN** (Cloud Resource Name). Tu cuenta tiene
además una **clave API**, también llamada token, de 44 caracteres: es la que usa
Qiskit para autenticarse.

Entras a IBM Quantum Platform con un IBMid o una cuenta de Google; esas
credenciales no son las de la cuenta de IBM Cloud. Y en la cabecera eliges
cuenta y región: `us-east` o `eu-de`. La región decide dónde corren tus trabajos
y dónde se guardan sus datos. Con la misma clave accedes a las dos, pero solo
ves las instancias de la región en la que estás.

## Guardar las credenciales

En un equipo de confianza, como tu laptop, lo recomendable es guardar las
credenciales una vez con `save_account`:

- `token`: la clave API.
- `instance`: opcional; el CRN o el nombre de la instancia.
- `name`: un nombre para este juego de credenciales.
- `set_as_default`: lo marca como predeterminado.
- `overwrite`: permite reemplazar uno guardado con el mismo nombre.

Si no das instancia, puedes poner filtros para la selección automática:
`plans_preference`, `region` y `tags`.

Las credenciales se guardan en `~/.qiskit/qiskit-ibm.json`; no lo edites a mano.
Este ejemplo las guarda en un archivo temporal, con una clave falsa:

```python
import json
import tempfile
from qiskit_ibm_runtime import QiskitRuntimeService

with tempfile.TemporaryDirectory() as carpeta:
    archivo = f"{carpeta}/qiskit-ibm.json"
    QiskitRuntimeService.save_account(
        token="k" * 44,  # una clave de práctica
        instance="crn:v1:bluemix:public:quantum-computing:us-east:a/practica:curso::",
        name="personal",
        set_as_default=True,
        filename=archivo,
    )
    print(sorted(QiskitRuntimeService.saved_accounts(filename=archivo)))
    print(json.loads(open(archivo).read())["personal"]["token"][:8], "…")
```

```text
['personal']
kkkkkkkk …
```

La clave queda en el archivo **sin cifrar**. Protege el archivo como proteges la
clave: no lo subas a un repositorio ni lo compartas.

## Cargar el servicio

Después, cada vez que lo necesites, basta con `QiskitRuntimeService()` sin
argumentos: carga las credenciales por defecto. Con `name` eliges otro juego
guardado:

```python no-run
service = QiskitRuntimeService()  # credenciales por defecto
service = QiskitRuntimeService(name="mi-cuenta")  # otro juego guardado
service = QiskitRuntimeService(token="<CLAVE>", instance="<CRN>")
service = QiskitRuntimeService(channel="local")  # pruebas locales
print(service.active_instance())
```

Hay reglas sutiles. Si das `token` y `name` a la vez, se ignora el `token` y se
usa la cuenta guardada. Si das `name` e `instance`, intenta esa instancia con
esa cuenta. Y si guardaste varias sin marcar ninguna por defecto, se usa la que
va última en orden alfabético. Para pruebas locales existe `channel="local"`,
que no necesita credenciales.

Un error frecuente: un `401 Unauthorized` probablemente significa que usaste un
token portador, de la API REST, en lugar de tu clave API.

### Antes de elegir instancia, apuesta

Tienes dos instancias con la misma clave: la A, del plan Open, gratuita, y la B,
de pago. Pides un procesador al que solo la instancia de pago tiene acceso, sin
indicar ninguna. ¿Cuál usará el servicio?

<details>
<summary>Resultado</summary>

La B: la única que puede usar ese procesador, aunque tenga costo.

</details>

## Selección automática de instancia

Si das la clave pero no la instancia, el servicio elige la más adecuada para lo
que pides, en este orden:

1. Si solo tienes acceso a una instancia, esa.
2. Si las credenciales guardadas traen instancia, esa.
3. Si varias instancias pueden usar el procesador pedido, decide tu preferencia
   de planes; por defecto, las gratuitas primero.
4. Si solo una puede usarlo, se elige esa, aunque sea de pago.

La instancia elegida aparece en un aviso, y `service.active_instance()` te la
muestra.

## Equipos públicos

En un equipo que no es tuyo, una computadora pública por ejemplo, lo mejor es no
ejecutar código. Si debes hacerlo, pasa la clave directamente al crear el
servicio, sin `save_account`, y al terminar bórrala en la página de claves API y
crea una nueva.

```python no-run
service = QiskitRuntimeService(token="<CLAVE>", instance="<CRN>")  # sin guardar
```

Regla de oro: nunca pongas tu clave en el código fuente, en un cuaderno o en un
repositorio. Si se filtra, revócala de inmediato.

**Piensa.** ¿Qué credenciales usa
`QiskitRuntimeService(token="token_B", name="cuenta_A")`?

<details>
<summary>Respuesta</summary>

Las guardadas como `cuenta_A`: con `name` presente, el `token` se ignora.

</details>

## Los planes

IBM Quantum Platform tiene un plan gratuito y varios de pago:

| Plan          | Qué ofrece                                                         |
| ------------- | ------------------------------------------------------------------ |
| Open          | gratis · 10 min de QPU por 28 días · solo `us-east` · sin sesiones |
| Pay-As-You-Go | pagas lo que consumes                                              |
| Flex          | 400 min o más prepagados, válidos un año                           |
| Premium       | suscripción empresarial · Qiskit Functions                         |
| On-Prem       | sistema dedicado en tus instalaciones, mantenido por IBM           |

Desde marzo de 2026, los usuarios activos del plan Open pueden sumar 180 minutos
más durante un año. En Flex compras minutos por adelantado y los repartes entre
instancias.

### Antes de gastar, apuesta

Ya pagas por uso y fijaste un límite de costo en la instancia. Tienes un trabajo
largo en ejecución y, a mitad de camino, el gasto llega al límite. ¿Qué pasa con
ese trabajo?

<details>
<summary>Resultado</summary>

Los trabajos en curso se cancelan, con el motivo «Ran too long», y no empieza
ninguno más hasta que subas el límite.

</details>

## Controlar el gasto

Para pasar del plan Open a Pay-As-You-Go, actualizas tu cuenta de IBM Cloud con
una tarjeta y creas una instancia de ese plan. No se cobra nada hasta que envíes
trabajos con ella.

Lo primero que conviene hacer es fijar un límite de costo en la instancia: desde
la página de instancias, la API o la línea de comandos de IBM Cloud. Se fija en
dólares y se convierte a segundos de ejecución. Ojo: el uso se reporta cada
cierto tiempo, así que un trabajo puede pasarse un poco del límite, y eso
también se factura.

Para docentes existen las cuentas Classroom: plan Open para cada estudiante, sin
tarjeta, gestionadas por el profesor.

## Tu turno

Trabajas con un archivo local y una clave falsa, sin cuenta. El primer ejercicio
guarda una cuenta con `save_account` y apuesta cómo queda la clave en el
archivo:

```sh
rising pull qiskit/8.13
cd 8.13-guardar-cuenta
rising watch
```

Los otros dos son `qiskit/8.14` (`8.14-cuenta-predeterminada`, que la segunda
cuenta guardada sea la predeterminada) y `qiskit/8.15` (`8.15-minutos-libres`,
los minutos que quedan en la ventana móvil de 28 días del plan Open).

## Para pensar

- Tu clave API se filtra en un repositorio público. Describe, paso a paso, qué
  harías y en qué orden.
- En el hito V ejecutarás en un QPU real con un presupuesto de un minuto. ¿Qué
  plan usarías y qué límite fijarías antes de enviar nada?

## Resumen

- Cuenta de IBM Cloud → instancia (CRN) + clave API de 44 caracteres.
- `save_account()` en equipos de confianza; la clave queda en el archivo sin
  cifrar. En equipos públicos, clave a mano y luego borrarla.
- Selección automática de instancia con `plans_preference`, `region` y `tags`.
- Planes: Open (10 min/28 días), Pay-As-You-Go, Flex (≥ 400 min), Premium,
  On-Prem. Si pagas, fija un límite de costo.

Para seguir por tu cuenta:

- Crea tu cuenta en [IBM Quantum Platform](https://quantum.cloud.ibm.com), una
  instancia del plan Open y guarda tus credenciales con `save_account`.
- Ejecuta `QiskitRuntimeService().backends()` y anota qué procesadores tienes
  disponibles.
- Guías originales:
  [cloud-setup](https://quantum.cloud.ibm.com/docs/en/guides/cloud-setup) ·
  [cloud-setup-invited](https://quantum.cloud.ibm.com/docs/en/guides/cloud-setup-invited)
  ·
  [cloud-setup-untrusted](https://quantum.cloud.ibm.com/docs/en/guides/cloud-setup-untrusted)
  ·
  [save-credentials](https://quantum.cloud.ibm.com/docs/en/guides/save-credentials)
  ·
  [initialize-account](https://quantum.cloud.ibm.com/docs/en/guides/initialize-account)
  ·
  [classroom-accounts](https://quantum.cloud.ibm.com/docs/en/guides/classroom-accounts)
  ·
  [plans-overview](https://quantum.cloud.ibm.com/docs/en/guides/plans-overview)
  ·
  [upgrade-from-open](https://quantum.cloud.ibm.com/docs/en/guides/upgrade-from-open)
  · [manage-cost](https://quantum.cloud.ibm.com/docs/en/guides/manage-cost).
