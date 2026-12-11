# Organizaciones e instancias

IBM Quantum Platform organiza el acceso con instancias: despliegues del servicio
de computación cuántica que gestionan los trabajos, cuánticos y clásicos. Vas a
ver qué decide su plan y su región, cómo se planifica el acceso de una
organización y cómo funcionan las asignaciones y los límites.

Necesitas saber qué son los trabajos del runtime. No necesitas cuenta: todo son
decisiones de diseño y datos de ejemplo.

## Qué es una instancia

| Una instancia tiene |                                             |
| ------------------- | ------------------------------------------- |
| un plan             | Open · Pay-As-You-Go · Flex · Premium       |
| una región          | `us-east` · `eu-de`                         |
| un CRN              | `crn:v1:bluemix:public:quantum-computing:…` |

Necesitas una instancia por cada plan y cada región que quieras usar. La región,
Washington (`us-east`) o Frankfurt (`eu-de`), decide qué QPUs ves, dónde se hace
la compilación y dónde quedan tus datos: circuitos, parámetros y resultados.
Todo lo que ejecutan los colaboradores de una instancia cuenta para su uso.

## Los planes

| Plan          | Costo    | Particularidad                    |
| ------------- | -------- | --------------------------------- |
| Open          | gratis   | 10 min / 28 días · solo `us-east` |
| Pay-As-You-Go | por uso  | límite de costo opcional          |
| Flex          | contrato | límite durante el contrato        |
| Premium       | contrato | límite por ventana de 28 días     |

Open es gratuito: hasta diez minutos de QPU en una ventana móvil de veintiocho
días, y solo en `us-east`. Pay-As-You-Go cobra por uso, con un límite de costo
opcional. Flex y Premium se contratan con IBM y tienen tiempo asignado; en Flex
el límite vale durante el contrato y en Premium por ventana de veintiocho días.

En el código eliges la instancia por CRN o por nombre al crear el servicio; si
no la indicas, ves backends y trabajos de todas.

```python no-run
service = QiskitRuntimeService(instance="<CRN o nombre>")
```

## Planificar una organización

Antes de crear nada hay que decidir varias cosas:

- Cómo se definen las identidades: usuarios de IBM Cloud, de otro proveedor de
  identidad, o ambos.
- Cuántas instancias hacen falta y para qué: por ejemplo, una por equipo. Los
  trabajos pertenecen a la instancia y todos sus usuarios los ven.
- Qué usuarios acceden a qué instancias y si pueden borrar trabajos.
- Cómo organizar el acceso: con el grupo de colaboradores que se crea con cada
  instancia, con grupos propios o con grupos de recursos, que separan instancias
  de forma rígida, porque una instancia no puede cambiar de grupo de recursos.

## Los pasos de configuración

1. Ajustar IAM: la visibilidad de la lista de usuarios y quién puede crear
   claves de API.
2. Crear grupos de recursos (opcional).
3. Crear las instancias, con nombres pensados, como `qr_ml`.
4. Crear un rol personalizado y un grupo de acceso por instancia, con los
   permisos mínimos.
5. Configurar el proveedor de identidad e invitar usuarios.
6. Permitir en el cortafuegos los dominios de IBM Cloud y de la región.

## Asignaciones y límites

En Premium y Flex, la cuenta tiene un tiempo contratado que se reparte entre
instancias. El tiempo asignado a cada una lo usa el planificador de reparto
justo para su prioridad en la cola.

La asignación puede ser además un límite.

### Antes de ver el límite, apuesta

Una instancia Premium tiene un límite de uso y lo alcanza cuando tiene un
trabajo en ejecución y tres en cola. ¿Qué crees que pasa con esos cuatro
trabajos?

<details>
<summary>Resultado</summary>

El que se ejecuta continúa y los tres en cola esperan a que haya tiempo. Nada se
cancela.

</details>

| Al llegar al límite   |                           |
| --------------------- | ------------------------- |
| trabajos en ejecución | continúan                 |
| trabajos pendientes   | siguen en cola            |
| cancelaciones         | ninguna                   |
| trabajos nuevos       | esperan a que haya tiempo |

Los colaboradores pueden seguir enviando trabajos, pero esperan hasta que haya
tiempo: en Flex, hasta que suban el límite; en Premium, hasta la siguiente
ventana. Si la asignación no es un límite y se supera, los trabajos siguen, pero
con menor prioridad y colas más largas.

**Piensa.** Una instancia Flex superó su tiempo asignado, pero la asignación no
estaba marcada como límite. ¿Qué pasa con sus trabajos nuevos?

<details>
<summary>Respuesta</summary>

Siguen, con menor prioridad y colas más largas. Sin límite no se bloquea nada;
la instancia solo pierde prioridad en el reparto justo.

</details>

## La ventana móvil del plan Open

Los diez minutos del plan Open se miden en una ventana móvil de veintiocho días:
cada día que pasa, los usos más viejos dejan de contar. Mueve el día de hoy y
mira qué usos siguen dentro de la ventana.

```figure
64-organizaciones
```

## Gestión por API y registros

Las instancias se pueden gestionar por programa con la API Resource Controller
de IBM Cloud: obtener, listar, crear y actualizar instancias, autenticándote con
un token bearer. El CRN va codificado dentro de la ruta: sus dos puntos y sus
barras también se codifican.

```sh
curl --request GET \
  --url 'https://resource-controller.cloud.ibm.com/v2/resource_instances/<CRN_codificado>' \
  --header 'Authorization: Bearer <TOKEN>'
```

La respuesta incluye los campos estándar y, en `extensions`, campos cuánticos:

| Campo en `extensions`      | Significado                             |
| -------------------------- | --------------------------------------- |
| `instance_limit_seconds`   | límite de uso                           |
| `usage_allocation_seconds` | asignación (reparto justo)              |
| `backends`                 | backends permitidos (`["ANY"]` = todos) |

La misma API sirve para habilitar Qiskit Functions en una instancia. Y para
auditoría, el servicio genera registros de plataforma cada vez que cambia el
estado de un trabajo, que IBM Cloud Logs Routing envía a donde configures.

## Tu turno

Cuatro ejercicios: armar la dirección de una instancia con su CRN codificado,
resolver qué backends permite su lista, arreglar el cálculo de lo que queda en
la ventana móvil y escribir qué pasa con los trabajos al llegar a un límite o a
una asignación.

```sh
rising pull qiskit/8.40
cd 8.40-url-de-instancia
rising watch
```

Los otros tres son `qiskit/8.41`, `qiskit/8.42` y `qiskit/8.43`.

## Para pensar

- ¿Por qué crees que alcanzar un límite deja los trabajos en cola en lugar de
  cancelarlos? ¿Qué se perdería si se cancelaran?
- Tu laboratorio tiene dos equipos y un proyecto compartido. ¿Cuántas instancias
  crearías, y cuáles tendrían un límite y cuáles solo una asignación?

## Resumen

- Una instancia es un despliegue del servicio con un plan y una región; se
  identifica por su CRN.
- Los planes: Open (10 min / 28 días móviles, solo `us-east`), Pay-As-You-Go,
  Flex y Premium.
- La asignación de tiempo da prioridad en el reparto justo; como límite, detiene
  el consumo sin cancelar nada.
- La configuración se planifica: IAM, grupos de recursos, instancias, grupos de
  acceso, proveedor de identidad y cortafuegos.
- La API Resource Controller gestiona instancias; `extensions` trae límite,
  asignación y backends permitidos.

Para seguir por tu cuenta:

- Diseña la estructura de instancias y grupos para un laboratorio con dos
  equipos y un proyecto compartido.
- Consulta con la API Resource Controller los campos `extensions` de una de tus
  instancias.
- Guías originales:
  [considerations-set-up-runtime](https://quantum.cloud.ibm.com/docs/en/guides/considerations-set-up-runtime),
  [quickstart-steps-org](https://quantum.cloud.ibm.com/docs/en/guides/quickstart-steps-org),
  [instances](https://quantum.cloud.ibm.com/docs/en/guides/instances),
  [allocation-limits](https://quantum.cloud.ibm.com/docs/en/guides/allocation-limits),
  [access-instances-platform-apis](https://quantum.cloud.ibm.com/docs/en/guides/access-instances-platform-apis)
  y [logging](https://quantum.cloud.ibm.com/docs/en/guides/logging).
