# Cuentas, grupos de acceso y usuarios

Una cuenta de IBM Cloud contiene usuarios e instancias de servicio. Vas a ver
cómo se organizan las políticas de acceso, qué roles convienen a cada tarea y
cómo se invita y gestiona a los usuarios.

Necesitas saber qué es una instancia (la lección anterior). No necesitas una
cuenta: los ejercicios trabajan con listas de permisos de ejemplo.

## La estructura de una cuenta

```text
cuenta → usuarios → grupos de acceso (políticas) → instancias
```

A cada usuario se le asignan políticas de acceso, que dan permisos sobre
instancias, y las políticas se agrupan en grupos de acceso, la forma habitual de
gestionarlas. Por defecto, todos los usuarios de una cuenta se ven entre sí; se
puede restringir.

## Dos familias de roles

Los roles son de dos familias: los de plataforma gestionan recursos y los de
servicio actúan dentro de la instancia.

| Plataforma    |                             |
| ------------- | --------------------------- |
| Viewer        | ver instancias              |
| Operator      | + gestionar credenciales    |
| Editor        | + crear y borrar instancias |
| Administrator | todo                        |

| Servicio |                                    |
| -------- | ---------------------------------- |
| Reader   | solo lectura, por ejemplo trabajos |
| Writer   | + ejecutar trabajos                |
| Manager  | + instancias, límites, cancelar    |

Muchas acciones combinan ambos: para ejecutar trabajos hace falta Writer de
servicio y Viewer de plataforma sobre la instancia.

## Grupos de acceso

Cada instancia creada desde la plataforma trae su grupo de colaboradores. Para
la administración se recomienda crear además un grupo de administradores de IBM
Quantum, con estas políticas:

| Política                            | Roles                   |
| ----------------------------------- | ----------------------- |
| IBM Quantum Compute Service         | Manager + Administrator |
| All account management services     | Viewer                  |
| All IAM Account Management services | Administrator           |
| Support Center                      | Administrator           |

Los grupos se crean desde la consola, la CLI o la API de IBM Cloud:

```sh
ibmcloud iam access-group-create GROUP_NAME -d "Administradores de IBM Quantum"
```

## Roles personalizados

Cuando los roles predefinidos no encajan, se crean roles personalizados
eligiendo acciones concretas del servicio.

### Antes de los roles personalizados, apuesta

Un rol personalizado se compone de estas siete acciones:

```text
quantum-computing.device.read
quantum-computing.job.create
quantum-computing.job.read
quantum-computing.job.cancel
quantum-computing.program.read
quantum-computing.program.delete
quantum-computing.user.logout
```

Un usuario con este rol, ¿podrá borrar un trabajo (`DELETE /v1/jobs/{id}`)?

<details>
<summary>Resultado</summary>

No. Borrar trabajos es `quantum-computing.job.delete`, una acción aparte que no
está en la lista. Crear, cancelar o borrar programas no lo incluyen.

</details>

Borrar programas no es borrar trabajos: son acciones distintas. Para un rol de
trabajo con instancias se añaden las siete acciones anteriores y, opcionalmente,
`quantum-computing.job.delete`. Otro ejemplo: un rol que solo ve la analítica de
uso, `instance-usage.read`.

Un patrón útil: dos roles, uno lector sin acciones de cancelar, borrar ni
actualizar, y otro escritor con todas, cada uno en su grupo.

| Rol        | Acciones                           |
| ---------- | ---------------------------------- |
| `MLreader` | sin cancelar, borrar ni actualizar |
| `MLwriter` | todas las acciones                 |

## Invitar y gestionar usuarios

Crea las instancias antes de invitar. Desde Access management, en la plataforma,
invitas por correo y asignas grupos; el usuario recibe la invitación y verá la
nueva cuenta en su selector. Si ya tiene cuenta de IBM Cloud, también se le
invita desde IAM; no se le puede gestionar hasta que acepte y entre una vez.

Al quitar a alguien de una instancia, deja de ver sus trabajos, pero los demás
siguen viéndolos.

Para inicio de sesión único se conecta un proveedor de identidad externo, por
SAML o con App ID, y con reglas dinámicas los usuarios se asignan solos a
grupos. Un cuidado: en las reglas dinámicas no uses valores que sean subcadenas
de otros, como `ml` y `chemlab`: la regla de `ml` también daría acceso a
`chemlab`.

**Piensa.** Una estudiante debe poder ejecutar trabajos en una instancia, pero
no crear instancias ni cancelar trabajos ajenos. ¿Qué roles le das sobre esa
instancia?

<details>
<summary>Respuesta</summary>

Writer de servicio y Viewer de plataforma: Writer permite ejecutar trabajos y
Viewer permite ver la instancia, sin permisos de gestión.

</details>

## Tu turno

Tres ejercicios sobre permisos: calcular qué llamadas de la API permite un rol,
derivar un rol lector quitando cancelar, borrar y actualizar, y detectar valores
que son subcadenas de otros para que una regla dinámica no dé más acceso del que
pretendes.

```sh
rising pull qiskit/8.44
cd 8.44-llamadas-del-rol
rising watch
```

Los otros dos son `qiskit/8.45` y `qiskit/8.46`.

## Para pensar

- La guía recomienda dar a cada persona los permisos mínimos. ¿Qué riesgo
  concreto corre una organización que da Manager a todo el mundo?
- Tu equipo tiene estudiantes, investigadoras y una persona que audita el uso.
  ¿Qué grupos de acceso crearías y qué roles tendría cada uno?

## Resumen

- Una cuenta tiene usuarios, instancias, políticas de acceso y grupos de acceso.
- Roles de plataforma (Viewer, Operator, Editor, Administrator) y de servicio
  (Reader, Writer, Manager); ejecutar trabajos pide Writer + Viewer.
- Los roles personalizados se componen de acciones concretas
  (`quantum-computing.*`); cada acción abre unas llamadas concretas.
- Los usuarios se invitan desde Access management o IAM, o llegan de un
  proveedor de identidad; ojo con las subcadenas en las reglas dinámicas.

Para seguir por tu cuenta:

- Revisa en [IAM Roles](https://cloud.ibm.com/iam/roles) las acciones de los
  roles Reader, Writer y Manager de Quantum Compute.
- Diseña un rol personalizado de solo lectura para auditores.
- Guías originales:
  [cloud-account-structure](https://quantum.cloud.ibm.com/docs/en/guides/cloud-account-structure),
  [access-groups](https://quantum.cloud.ibm.com/docs/en/guides/access-groups),
  [custom-roles](https://quantum.cloud.ibm.com/docs/en/guides/custom-roles),
  [invite-and-manage-users](https://quantum.cloud.ibm.com/docs/en/guides/invite-and-manage-users),
  [manage-appid](https://quantum.cloud.ibm.com/docs/en/guides/manage-appid) y
  [manage-cloud-users](https://quantum.cloud.ibm.com/docs/en/guides/manage-cloud-users).
