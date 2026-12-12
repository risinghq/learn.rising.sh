// Every sentence `rising` prints, in English and Spanish. A sentence about a course speaks the
// course's language; one printed before any course is known speaks the learner's locale.
// Spanish copy is plain and native, with no em dashes.

export type Lang = "en" | "es";

const en = {
  help: `rising: courses from learn.rising.sh on your machine.

  rising pull COURSE/ID [--force]    create an exercise, such as git/1.1
  rising next [COURSE]               create the first unsolved exercise
  rising test                        check the exercise you are in
  rising watch [COURSE/ID]           check again after each change
  rising show [COURSE/ID]            print the task
  rising hint [COURSE/ID]            print the hints
  rising reset [COURSE/ID]           delete your work and create it again
  rising list [COURSE]               list the courses, or one course's exercises
  rising update                      move this course to its latest revision
  rising python [--course C] ARGS    run the course's Python, with its packages
  rising login | logout | sync       keep your progress in your account`,
  unknown: "There is no exercise {ref}. Run: rising list {course}",
  outside: "You are not inside an exercise. Go into its directory or name it.",
  exists: "{target} already exists. Run `rising reset {ref}` to start over.",
  missing: "{target} does not exist. First run: rising pull {ref}",
  failed: "Could not create {name}.",
  ready: "Ready. Go into {name} and work there:\n  cd {where}",
  started: "You already started {name}. Go in and continue:\n  cd {where}",
  after:
    "Read the task again with `rising show` and check your work with `rising test`.",
  next: "Run `rising next` for the next one.",
  done: "You solved every exercise.",
  count: "{done} of {total} solved.",
  again: "{name} created again in {target}",
  moved:
    "Your shell is still in the deleted directory. Go in again:\n  cd {target}",
  watching:
    "Watching {name}. Save a file or run a command to check again. Ctrl+C stops.",
  no_tool: "{tool} is not installed. The course needs {tool} {need} or later.",
  old_tool: "Your {tool} is {have}. The course needs {need} or later.",
  no_bash: "bash is required. On Windows, use WSL.",
  preparing:
    "Preparing the Python environment for {course}. The first time takes a few minutes.",
  no_uv:
    "This course runs Python through uv, which is not installed. Install it, then try again:\n  curl -LsSf https://astral.sh/uv/install.sh | sh",
  env_failed: "Could not prepare the course's Python environment.",
  passed: "Solved.",
  failing: "Not solved yet.",
  no_file: "{file} was not found.",
  grader_failed: "The checker failed:\n{why}",
  grader_slow: "The checker did not finish in time.",
  no_course: "{slug}: there is no course with that name.",
  no_python: "{slug} does not use Python.",
  bad_ref: "{ref}: use course/id, such as git/1.1.",
  pick: "Name a course. `rising list` shows them.",
  catalog_more:
    "`rising list COURSE` downloads a course and shows its exercises.",
  local:
    "RISING_COURSES points at your own courses: rising does not change them.",
  updated: "{course} is at its latest revision.",
  unreachable: "Could not reach {site}: {why}",
  site_error: "{site} answered {code}. Try again later.",
  usage: "Unknown command {verb}. `rising help` lists them.",
  login_open: "Open {url}\nand confirm the code {code}.",
  login_done: "Signed in. Your solved exercises go to your account.",
  login_expired: "The code expired. Run `rising login` again.",
  login_denied: "Sign-in was refused.",
  logout_done: "Signed out.",
  session_ended:
    "Your session ended. Run `rising login` to keep saving your progress.",
  synced: "{count} exercises of {course} in your account.",
  signed_out: "You are not signed in. Run `rising login` first.",
  app_courses: "Courses",
  app_courses_keys: "enter opens · q quits",
  app_course_keys: "enter starts · h hints · tab moves · esc courses · q quits",
  app_loading: "Loading…",
  app_creating: "Creating {name}…",
  app_checking: "Checking…",
  app_work: "Work in {where}. Each change is checked again.",
};

type Key = keyof typeof en;

const es: Record<Key, string> = {
  help: `rising: los cursos de learn.rising.sh en tu máquina.

  rising pull CURSO/ID [--force]     crea un ejercicio, como git/1.1
  rising next [CURSO]                crea el primer ejercicio sin resolver
  rising test                        comprueba el ejercicio en el que estás
  rising watch [CURSO/ID]            comprueba de nuevo tras cada cambio
  rising show [CURSO/ID]             muestra el enunciado
  rising hint [CURSO/ID]             muestra las pistas
  rising reset [CURSO/ID]            borra tu trabajo y lo crea de nuevo
  rising list [CURSO]                lista los cursos, o los ejercicios de uno
  rising update                      lleva este curso a su última revisión
  rising python [--course C] ARGS    ejecuta el Python del curso, con sus paquetes
  rising login | logout | sync       guarda tu avance en tu cuenta`,
  unknown: "No existe el ejercicio {ref}. Ejecuta: rising list {course}",
  outside: "No estás dentro de un ejercicio. Entra a su carpeta o nómbralo.",
  exists:
    "{target} ya existe. Ejecuta `rising reset {ref}` para empezar de nuevo.",
  missing: "{target} no existe. Primero ejecuta: rising pull {ref}",
  failed: "No se pudo crear {name}.",
  ready: "Listo. Entra a {name} y trabaja ahí:\n  cd {where}",
  started: "Ya empezaste {name}. Entra y continúa:\n  cd {where}",
  after:
    "Vuelve a leer el enunciado con `rising show` y comprueba con `rising test`.",
  next: "Ejecuta `rising next` para el siguiente.",
  done: "Resolviste todos los ejercicios.",
  count: "{done} de {total} resueltos.",
  again: "{name} se creó de nuevo en {target}",
  moved:
    "Tu terminal sigue en la carpeta borrada. Entra de nuevo:\n  cd {target}",
  watching:
    "Vigilando {name}. Guarda un archivo o ejecuta un comando. Ctrl+C termina.",
  no_tool:
    "{tool} no está instalado. El curso necesita {tool} {need} o posterior.",
  old_tool: "Tu {tool} es {have}. El curso necesita {need} o posterior.",
  no_bash: "Se necesita bash. En Windows, usa WSL.",
  preparing:
    "Preparando el entorno de Python de {course}. La primera vez tarda unos minutos.",
  no_uv:
    "Este curso ejecuta Python con uv, que no está instalado. Instálalo y vuelve a intentarlo:\n  curl -LsSf https://astral.sh/uv/install.sh | sh",
  env_failed: "No se pudo preparar el entorno de Python del curso.",
  passed: "Pasó todos los casos.",
  failing: "Todavía no pasa todos los casos.",
  no_file: "No se encontró {file}.",
  grader_failed: "El corrector falló:\n{why}",
  grader_slow: "El corrector no terminó a tiempo.",
  no_course: "{slug}: no hay un curso con ese nombre.",
  no_python: "{slug} no usa Python.",
  bad_ref: "{ref}: usa curso/id, como git/1.1.",
  pick: "Nombra un curso. `rising list` los muestra.",
  catalog_more:
    "`rising list CURSO` descarga un curso y muestra sus ejercicios.",
  local: "RISING_COURSES apunta a tus cursos: rising no los cambia.",
  updated: "{course} está en su última revisión.",
  unreachable: "No se pudo llegar a {site}: {why}",
  site_error: "{site} respondió {code}. Prueba más tarde.",
  usage: "No existe la orden {verb}. `rising help` las muestra.",
  login_open: "Abre {url}\ny confirma el código {code}.",
  login_done:
    "Sesión iniciada. Tus ejercicios resueltos se guardan en tu cuenta.",
  login_expired: "El código venció. Ejecuta `rising login` de nuevo.",
  login_denied: "Se rechazó el inicio de sesión.",
  logout_done: "Sesión cerrada.",
  session_ended:
    "Tu sesión terminó. Ejecuta `rising login` para seguir guardando tu avance.",
  synced: "{count} ejercicios de {course} en tu cuenta.",
  signed_out: "No has iniciado sesión. Primero ejecuta `rising login`.",
  app_courses: "Cursos",
  app_courses_keys: "enter abre · q sale",
  app_course_keys:
    "enter empieza · h pistas · tab cambia · esc cursos · q sale",
  app_loading: "Cargando…",
  app_creating: "Creando {name}…",
  app_checking: "Comprobando…",
  app_work: "Trabaja en {where}. Cada cambio se comprueba de nuevo.",
};

export function say(
  lang: Lang,
  key: Key,
  values: Record<string, string | number> = {},
): string {
  const text = lang === "es" ? es[key] : en[key];
  return text.replace(/\{(\w+)\}/g, (whole: string, name: string) => {
    const value = values[name];
    return value === undefined ? whole : String(value);
  });
}

/** The learner's language from the locale, for what `rising` says before it knows a course. */
export function userLang(): Lang {
  const locale =
    process.env.LC_ALL || process.env.LC_MESSAGES || process.env.LANG || "";
  return locale.startsWith("es") ? "es" : "en";
}
