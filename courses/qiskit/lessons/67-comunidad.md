# Soporte, preguntas frecuentes y código abierto

Vas a ver dónde pedir ayuda según tu plan, algunas preguntas frecuentes, cómo
citar Qiskit y los QPUs en tu investigación y cómo participar en la comunidad de
código abierto.

Es la última lección del curso. No necesitas cuenta: con backends simulados
basta para escribir las citas.

## Pedir ayuda

| Necesidad                | Dónde                            |
| ------------------------ | -------------------------------- |
| soporte técnico (planes) | IBM Cloud Support Center         |
| ayuda de la comunidad    | Slack de Qiskit · Stack Exchange |
| errores y propuestas     | issues en GitHub                 |

Con cualquier plan, salvo las cuentas de prueba, las consultas van al centro de
soporte de IBM Cloud, abriendo un caso sobre Quantum Compute: errores de
trabajos, problemas de la plataforma, dudas de Qiskit o de computación cuántica.
Para ayuda de la comunidad están el Slack de Qiskit, con canales temáticos, y
Stack Exchange de computación cuántica. Y para reportar errores o pedir
funciones, los issues de GitHub de cada repositorio: el SDK, el cliente,
Serverless o el transpilador con IA.

## Problemas de cuenta

Si no puedes crear una cuenta, abre un caso de verificación de cuenta. Si tu
país no admite cuentas personales, puedes usar la documentación y los cursos sin
cuenta, una cuenta académica de SkillsBuild si eres estudiante o docente, o una
cuenta de prueba de treinta días. Si ves que tu cuenta está inactiva, revisa en
IBM Cloud si tienes pasos pendientes. Y si te invitaron a una cuenta, basta
aceptar la invitación, sin dar datos de facturación.

## Preguntas frecuentes

| Pregunta                       | Respuesta                                 |
| ------------------------------ | ----------------------------------------- |
| ¿Open con tarjeta: me cobran?  | no, salvo con una instancia Pay-As-You-Go |
| ¿clave de API vs token de API? | lo mismo (bearer: temporal)               |
| ¿debo usar mi región?          | no · Open solo en `us-east`               |
| ¿proxy?                        | sí, cliente ≥ 0.44                        |
| ¿Aer?                          | `pip install qiskit-aer` aparte           |

## Citar en tu investigación

### Antes de citar, apuesta

Escribes un artículo y ejecutaste tu experimento en el QPU `ibm_fez`. ¿Qué datos
del QPU debe llevar la cita?

<details>
<summary>Resultado</summary>

Su nombre único y, opcionalmente, su versión; conviene nombrar también el tipo
de procesador.

</details>

Si usas Qiskit en un artículo, cítalo con el archivo BibTeX del repositorio.
Para los equipos de IBM se recomienda un agradecimiento, y citar IBM Quantum con
su dirección y el año:

```text
We acknowledge the use of IBM Quantum services for this work. The views
expressed are those of the authors, and do not reflect the official policy
or position of IBM or the IBM Quantum team.
```

Los QPUs se citan por su nombre único, opcionalmente con la versión, y conviene
mencionar el tipo de procesador. De un backend salen los tres datos: `name`,
`backend_version` y `processor_type["family"]`.

```python
from qiskit_ibm_runtime.fake_provider import FakeFez, FakeSherbrooke


def cita_qpu(backend):
    familia = backend.processor_type["family"]
    return (
        f"In this paper we used `{backend.name}` (v{backend.backend_version}), "
        f"an IBM Quantum {familia} processor."
    )


print(cita_qpu(FakeFez()))
print(cita_qpu(FakeSherbrooke()))
```

```text
In this paper we used `fake_fez` (v1.2.8), an IBM Quantum Heron processor.
In this paper we used `fake_sherbrooke` (v1.6.58), an IBM Quantum Eagle processor.
```

Para la versión del software, no la escribas a mano: `version` de
`importlib.metadata` la lee del paquete instalado.

```python
from importlib.metadata import version

print(
    f"IBM Quantum (2026). Qiskit IBM Runtime (Version "
    f"{version('qiskit-ibm-runtime')}) [computer software]. "
    f"https://quantum.cloud.ibm.com/"
)
```

```text
IBM Quantum (2026). Qiskit IBM Runtime (Version 0.51.0) [computer software]. https://quantum.cloud.ibm.com/
```

## Código abierto

Desde 2016, IBM Quantum abrió el acceso a computadores cuánticos en la nube y
liberó como código abierto partes clave de su software, empezando por Qiskit,
hoy el entorno de computación cuántica más usado. Puedes contribuir de muchas
formas: código mediante pull requests, documentación, o ayudando a otros en
Slack. Para aportar código se firma un acuerdo de licencia de contribuidor.

## Código de conducta

La comunidad de Qiskit tiene un código de conducta: tratar a todos con respeto y
dignidad, sin acoso, sin importar edad, apariencia, discapacidad, etnia,
identidad de género, nivel de experiencia, nacionalidad, religión u orientación.
Vale en línea y en persona.

| Sí                                   | No                                     |
| ------------------------------------ | -------------------------------------- |
| lenguaje inclusivo, respeto, empatía | acoso, insultos, imágenes sexualizadas |
| aceptar la crítica constructiva      | publicar información privada ajena     |
| colaborar antes que confrontar       | aunque se diga «en broma»              |

**Piensa.** Encontraste un error reproducible en el transpilador del SDK de
Qiskit. ¿Dónde lo reportas?

<details>
<summary>Respuesta</summary>

Como issue en github.com/Qiskit/qiskit. El soporte de IBM es para tu cuenta y
tus trabajos; los errores del SDK van a GitHub, donde otros pueden reproducirlos
y seguirlos.

</details>

## Tu turno

Tres ejercicios con backends simulados: escribir la cita de un programa de IBM
Quantum con la versión instalada, hacer que la cita de un QPU sirva para
cualquier familia de procesador y armar la sección de citas completa de un
artículo.

```sh
rising pull qiskit/8.50
cd 8.50-cita-de-programa
rising watch
```

Los otros dos son `qiskit/8.51` y `qiskit/8.52`.

## Tu proyecto: el informe final

El último hito reúne lo que necesitas para escribir un informe reproducible.
Recalculas la magnetización de tu cadena de espines:

$$M(t) = \frac{1}{N}\sum_i \langle Z_i \rangle$$

con la curva exacta, los pasos de Trotter y la simulación con el ruido de
`FakeFez`. Eliges cuántos pasos usar, equilibrando el error con la profundidad
del circuito transpilado. Y escribes el informe: parámetros, tabla de
resultados, versiones de software y la cita de Qiskit y del QPU. Con las mismas
semillas, cualquiera obtiene los mismos números. Los ejercicios `qiskit/7.25`,
`qiskit/7.26` y `qiskit/7.27` construyen la referencia, la curva y el informe.

## Para pensar

- ¿Qué necesita una persona ajena para reproducir tu informe dentro de un año?
  Haz una lista y marca qué parte ya incluye tu código.
- Alguien te pide ayuda en Slack con un error. ¿Qué datos pondrías al preguntar,
  o al abrir un issue, para que la comunidad pueda reproducirlo?

## Resumen

- Soporte: casos en IBM Cloud Support Center; comunidad: Slack de Qiskit y Stack
  Exchange; errores y propuestas: issues en GitHub.
- Citar Qiskit con su BibTeX y los QPUs por nombre y versión, mencionando el
  procesador.
- Código abierto desde 2016; contribuir por pull requests, documentación o ayuda
  en Slack.
- Código de conducta: respeto, inclusión y colaboración.

Para seguir por tu cuenta:

- Únete al [Slack de Qiskit](https://qisk.it/join-slack) y busca el canal de tu
  tema favorito.
- Busca en GitHub un issue de Qiskit con la etiqueta «good first issue».
- Guías originales:
  [support](https://quantum.cloud.ibm.com/docs/en/guides/support),
  [faq](https://quantum.cloud.ibm.com/docs/en/guides/faq),
  [open-source](https://quantum.cloud.ibm.com/docs/en/guides/open-source) y
  [code-of-conduct](https://quantum.cloud.ibm.com/docs/en/guides/code-of-conduct).
