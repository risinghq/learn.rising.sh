# Seguridad y cumplimiento

Vas a ver cómo se protegen y retienen tus datos en IBM Cloud, qué parte de la
seguridad es tuya y cuál de IBM, y las herramientas de red, auditoría y
disponibilidad que tienes.

Necesitas conocer las instancias, los roles y los permisos de las dos lecciones
anteriores. No necesitas una cuenta: los ejercicios usan datos de ejemplo.

## Tus datos

Los datos que guardas en IBM Cloud están cifrados en reposo con una clave
aleatoria. Borrar una instancia elimina todo su contenido: trabajos, resultados,
parámetros y programas. Con el rol Manager también puedes borrar un trabajo
concreto. Mientras sigas usando el servicio, IBM conserva tus datos no borrados
durante tres años.

## Responsabilidad compartida

La seguridad es compartida:

| IBM                               | Tú                         |
| --------------------------------- | -------------------------- |
| infraestructura y actualizaciones | acceso con IAM             |
| notificar incidentes              | proteger tus claves de API |
| SLA de alta disponibilidad        | configurar la auditoría    |
| versionar las API                 | migrar de versión a tiempo |

IBM opera la infraestructura, entrega actualizaciones, notifica mantenimientos e
incidentes, cumple los acuerdos de nivel de servicio y versiona las API. Tú
gestionas el acceso con IAM, proteges tus claves, configuras la auditoría,
sigues las notificaciones y migras a versiones soportadas antes de que termine
el soporte de la anterior.

**Piensa.** Una clave de API de tu equipo apareció en un repositorio público.
¿De quién es la responsabilidad y qué haces?

<details>
<summary>Respuesta</summary>

Tuya: revocarla de inmediato, borrándola en IBM Cloud API keys, y crear otra.
Proteger las claves es responsabilidad del cliente.

</details>

Por eso las claves no se escriben en el código: se leen del entorno. Un detector
de claves en el código busca patrones como `api_key = "…"` o `token = '…'` con
valores largos; una clave leída de una variable de entorno no cuenta.

## Conexiones privadas y restricciones

Dentro de la red de IBM la comunicación siempre es privada. Pero tu conexión con
la plataforma va por internet, salvo que uses un punto de acceso privado virtual
(VPE) desde tu nube privada virtual: así el tráfico no sale a la red pública.

| Región    | Dominio privado (VPE)                   |
| --------- | --------------------------------------- |
| `us-east` | `private.us-east.quantum.cloud.ibm.com` |
| `eu-de`   | `private.eu-de.quantum.cloud.ibm.com`   |

### Antes de la red privada, apuesta

Has creado un VPE desde tu nube privada virtual. Ahora abres la consola web en
el navegador, ejecutas un script con el SDK de Python y haces una llamada a la
API REST. ¿Cuáles de las tres van por la red privada?

<details>
<summary>Resultado</summary>

El SDK y la API, no el sitio web. El VPE funciona con la API y el SDK; el sitio
web sigue yendo por internet.

</details>

Las restricciones basadas en contexto añaden una capa más: además de quién eres,
comprueban desde dónde llega la petición, por ejemplo desde ciertas redes. No
dan acceso; solo lo restringen.

## Alta disponibilidad

El servicio está desplegado en tres zonas de cada región, sin punto único de
fallo: si una zona cae, las peticiones siguen por las otras sin degradación
notable.

Ante un desastre regional, IBM reconstruye el servicio. Lo recomendado para ti:
crear una instancia en la otra región y reenviar los trabajos afectados, salvo
que necesites qubits concretos de esa región o tengas requisitos de residencia
de datos; en ese caso, esperar la recuperación. Con el plan Open tampoco hay
otra región a la que ir: solo existe en `us-east`.

## Auditoría y permisos

Para auditoría, el servicio genera eventos de actividad que IBM Cloud Activity
Tracker Event Routing envía a donde configures, y que puedes ver y alertar con
IBM Cloud Logs. Cada evento corresponde a una acción, y esas mismas acciones son
los permisos que componen los roles:

| Permiso `quantum-computing.` | Lo requiere                 |
| ---------------------------- | --------------------------- |
| `job.create`                 | `POST /v1/jobs`             |
| `job.cancel`                 | `POST /v1/jobs/{id}/cancel` |
| `device.read`                | `GET /v1/backends`          |
| `instance-usage.read`        | `GET /v1/instances/usage`   |

Hay un catálogo equivalente para el acceso directo a sistemas.

## Políticas de seguridad del código

Y en tu propio entorno: mantén las dependencias al día con herramientas como
Dependabot, que avisan cuando hay versiones vulnerables. Cada repositorio de
Qiskit (el SDK, el cliente y los addons) publica su política de seguridad en su
`SECURITY.md`, con cómo reportar vulnerabilidades.

## Tu turno

Tres ejercicios con datos de ejemplo: convertir eventos de auditoría en los
permisos que se ejercieron, ampliar un detector de claves escritas en el código
sin marcar las del entorno y decidir qué hacer ante una caída regional según tu
plan, tus qubits y la residencia de tus datos.

```sh
rising pull qiskit/8.47
cd 8.47-permisos-de-la-auditoria
rising watch
```

Los otros dos son `qiskit/8.48` y `qiskit/8.49`.

## Para pensar

- Una clave de API de tu equipo apareció en un repositorio público. Describe con
  tus palabras qué haces en los primeros diez minutos y por qué.
- En tu proyecto Ising, ¿qué parte dependería de qubits concretos de una región
  y cuál podrías reenviar sin cambios a otra?

## Resumen

- Datos cifrados en reposo; borrar una instancia borra todo su contenido;
  retención de tres años.
- Responsabilidad compartida: IBM opera el servicio; tú gestionas accesos,
  claves, auditoría y versiones.
- Red: VPE para tráfico privado (API y SDK, no el sitio web) y restricciones por
  contexto.
- Alta disponibilidad en tres zonas; ante un desastre regional, otra región si
  los qubits y la residencia lo permiten.
- Auditoría: Activity Tracker y permisos `quantum-computing.*`; Dependabot y
  `SECURITY.md` en cada repositorio.

Para seguir por tu cuenta:

- Activa Dependabot en un repositorio tuyo que use Qiskit.
- Revisa en la guía de
  [responsabilidades](https://quantum.cloud.ibm.com/docs/en/guides/responsibilities)
  qué te toca en recuperación ante desastres.
- Guías originales:
  [secure-data](https://quantum.cloud.ibm.com/docs/en/guides/secure-data),
  [responsibilities](https://quantum.cloud.ibm.com/docs/en/guides/responsibilities),
  [virtual-private-endpoints](https://quantum.cloud.ibm.com/docs/en/guides/virtual-private-endpoints),
  [ha-dr](https://quantum.cloud.ibm.com/docs/en/guides/ha-dr),
  [authorization-roles](https://quantum.cloud.ibm.com/docs/en/guides/authorization-roles),
  [security-policies](https://quantum.cloud.ibm.com/docs/en/guides/security-policies)
  y
  [context-based-restrictions](https://quantum.cloud.ibm.com/docs/en/guides/context-based-restrictions).
