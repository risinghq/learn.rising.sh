// Every word the reader shows, by course language. The catalog is the public home page and is
// always in Spanish.

const en = {
  progress: (done: number, total: number) =>
    `${done} of ${total} exercises solved`,
  size: (lessons: number, exercises: number) =>
    `${lessons} lessons · ${exercises} exercises`,
  start: "Start the course",
  resume: "Continue",
  finished: "You solved every exercise. Read it again from the start.",
  todo: "To do",
  solved: "Solved",
  solvedNext: "Solved. Go on to the next step.",
  copy: "Copy",
  copied: "Copied",
  hints: "Hints",
  contents: "Contents",
  stepOf: (i: number, n: number) => `Step ${i} of ${n}`,
  exercise: (id: string) => `Exercise ${id}`,
  pull: "Create the files",
  check: "Solve it in your editor, then check it",
  checkHelp:
    "Run it inside the exercise folder. rising watch checks again on every save.",
  back: "Back",
  next: "Next",
  nextLesson: "Next lesson",
  toCourse: "Back to the course",
  readOnly:
    "This is a read-only copy. To do the exercises, install rising and run",
  install: "How to install it",
  disconnected: "rising read stopped. Run it again to see your progress.",
  missing: "This step does not exist.",
  failed: "The course could not be loaded.",
  connected: "Connected",
  offline: "Not connected to rising",
  offlineShort: "Not connected",
  offlineHint: (slug: string) => `Start it again with: rising read ${slug}`,
  readOnlyLine: "Read-only copy",
  installRising: "Install rising",
  toDoExercises: "to do the exercises",
  lessons: "lessons",
  exercises: "exercises",
  language: "English",
  solvedOf: (done: number, total: number) => `${done} of ${total}`,
  solvedWord: "solved",
  readingOnly: "Reading only",
  readingShort: "Reading",
  lesson: (n: number) => `Lesson ${n}`,
  continueTo: (id: string) => `Continue: exercise ${id}`,
  where: (title: string, lesson: number, step: number) =>
    `${title} · lesson ${lesson}, step ${step}`,
  courseHome: "Course home",
  openOutline: "Open the contents",
  closeOutline: "Close the contents",
  previous: "Previous step",
  nextTo: (title: string) => `Next: ${title}`,
  notStarted: "Not started",
  getExercise: "Get the exercise",
  turnsGreen: "This box turns green when rising test passes.",
  hintsLead: (n: number) =>
    n === 1 ? "Stuck? There is one hint." : `Stuck? ${n} hints, one at a time.`,
  showHint: (i: number) => `Show hint ${i}`,
  lessonsWord: (n: number): string => (n === 1 ? "lesson" : "lessons"),
  exercisesWord: (n: number): string => (n === 1 ? "exercise" : "exercises"),
  allSolved: "You solved every exercise.",
  readAgain: "Read it again from the start",
  noLessons: "This course has no lessons yet.",
  noLessonsHelp:
    "rising found no lessons in the course folder. Add one, then run rising read again.",
  toCourses: "Back to the courses",
};

export type Words = typeof en;

const es: Words = {
  progress: (done, total) => `${done} de ${total} ejercicios resueltos`,
  size: (lessons, exercises) =>
    `${lessons} lecciones · ${exercises} ejercicios`,
  start: "Empezar el curso",
  resume: "Continuar",
  finished:
    "Resolviste todos los ejercicios. Puedes releer el curso desde el inicio.",
  todo: "Pendiente",
  solved: "Resuelto",
  solvedNext: "Resuelto. Sigue con el siguiente paso.",
  copy: "Copiar",
  copied: "Copiado",
  hints: "Pistas",
  contents: "Contenido",
  stepOf: (i, n) => `Paso ${i} de ${n}`,
  exercise: (id) => `Ejercicio ${id}`,
  pull: "Crea los archivos",
  check: "Resuélvelo en tu editor y compruébalo",
  checkHelp:
    "Ejecútalo dentro de la carpeta del ejercicio. rising watch vuelve a comprobar cada vez que guardas.",
  back: "Atrás",
  next: "Siguiente",
  nextLesson: "Siguiente lección",
  toCourse: "Volver al curso",
  readOnly:
    "Esta es una copia de solo lectura. Para hacer los ejercicios, instala rising y ejecuta",
  install: "Cómo instalarlo",
  disconnected:
    "rising read se detuvo. Vuelve a ejecutarlo para ver tu avance.",
  missing: "Este paso no existe.",
  failed: "No se pudo cargar el curso.",
  connected: "Conectado",
  offline: "Sin conexión con rising",
  offlineShort: "Sin conexión",
  offlineHint: (slug) => `Vuelve a iniciarlo con: rising read ${slug}`,
  readOnlyLine: "Copia de solo lectura",
  installRising: "Instala rising",
  toDoExercises: "para hacer los ejercicios",
  lessons: "lecciones",
  exercises: "ejercicios",
  language: "Español",
  solvedOf: (done, total) => `${done} de ${total}`,
  solvedWord: "resueltos",
  readingOnly: "Solo lectura",
  readingShort: "Lectura",
  lesson: (n) => `Lección ${n}`,
  continueTo: (id) => `Continuar: ejercicio ${id}`,
  where: (title, lesson, step) => `${title} · lección ${lesson}, paso ${step}`,
  courseHome: "Inicio del curso",
  openOutline: "Abrir el índice",
  closeOutline: "Cerrar el índice",
  previous: "Paso anterior",
  nextTo: (title) => `Siguiente: ${title}`,
  notStarted: "Sin empezar",
  getExercise: "Descarga el ejercicio",
  turnsGreen: "Este recuadro se pone verde cuando rising test pasa.",
  hintsLead: (n) =>
    n === 1
      ? "¿Atascado? Hay una pista."
      : `¿Atascado? ${n} pistas, una a la vez.`,
  showHint: (i) => `Ver la pista ${i}`,
  lessonsWord: (n) => (n === 1 ? "lección" : "lecciones"),
  exercisesWord: (n) => (n === 1 ? "ejercicio" : "ejercicios"),
  allSolved: "Resolviste todos los ejercicios.",
  readAgain: "Vuelve a leerlo desde el inicio",
  noLessons: "Este curso todavía no tiene lecciones.",
  noLessonsHelp:
    "rising no encontró ninguna lección en la carpeta del curso. Añade una y vuelve a ejecutar rising read.",
  toCourses: "Volver a los cursos",
};

export const words = { en, es };

export const catalog = {
  lead: "Cursos que corren en tu máquina, sin cuenta y sin conexión. Lees cada lección, haces los ejercicios en tu editor y rising los corrige.",
  steps: "Empieza en dos pasos",
  /** The Catalog appends a link to uv and the full stop. */
  install: "Instala rising. Necesitas",
  title: "Cursos de programación que se hacen en tu máquina.",
  courses: "Cursos",
  open: "Abre un curso.",
  note: "Esta página es una copia de solo lectura de los cursos.",
  english: "en inglés",
  /** The Catalog puts `rising` in code between these two. */
  leadStart:
    "Lees la lección en el navegador, resuelves cada ejercicio en tu editor y",
  leadEnd: "lo comprueba en tu terminal. Sin cuenta y sin conexión.",
  opens: "Se abre en tu navegador.",
  footer:
    "Esta página es una copia de solo lectura. El progreso solo existe en tu máquina.",
  copy: es.copy,
  copied: es.copied,
};
