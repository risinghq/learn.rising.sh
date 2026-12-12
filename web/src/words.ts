// Every word the reader shows, by course language. The catalog is the public home page and is
// always in Spanish. A key ending in Before or After surrounds code or a link the screen adds.

const plural = (one: string, many: string) => (n: number) =>
  `${n} ${n === 1 ? one : many}`;

const en = {
  copy: "Copy",
  copied: "Copied",
  failed: "The course could not be loaded.",
  theme: "Switch theme",
  openOutline: "Open the contents",
  closeOutline: "Close the contents",
  toCourse: "Back to the course",
  disconnected: "rising read stopped. Run it again to see your progress.",
  readOnlyLine: "Read-only copy",
  installRising: "Install rising",
  runBefore: "and run",
  toDoExercises: "to do the exercises.",
  unit: (n: number) => `Unit ${n}`,
  lessons: plural("lesson", "lessons"),
  exercises: plural("exercise", "exercises"),
  sections: plural("section", "sections"),
  lessonMeta: (n: number, total: number) => `Lesson ${n} of ${total}`,
  exercisesTitle: "Exercises",
  exercisesLead:
    "You solve them in your editor and check them in your terminal.",
  solved: "Solved",
  next: "Next",
  ctaStart: "Start:",
  ctaContinue: "Continue:",
  ctaPublic: "Start with",
  nextLesson: "Next lesson:",
  exercise: (id: string) => `Exercise ${id}`,
  of: "of",
  pullTitle: "Get the exercise",
  editTitle: "Solve it in your editor",
  editBefore: "Open the folder",
  editAfter: "in your editor and do what the task asks.",
  testTitle: "Check it",
  watchBefore: "With",
  watchAfter: "it checks again every time you save.",
  waitingTitle: "Waiting for your first",
  waitingSub: "This page updates itself when you run it.",
  solvedSub: "passed on your machine.",
  offlineTitle: "Not connected to rising read",
  offlineSub: (solved: boolean) =>
    `Last known state: ${solved ? "solved" : "not solved"}.`,
  hintsLead: (n: number) =>
    n === 1 ? "Stuck? There is one hint." : `Stuck? ${n} hints, one at a time.`,
  showHint: (i: number) => `Show hint ${i}`,
  lesson: (n: number) => `Lesson ${n}`,
  nextTo: "Next:",
  courseHome: "Course home",
  missing: "This step does not exist.",
  missingHelp: (course: string) =>
    `The address leads to no lesson or exercise of ${course}.`,
  language: "English",
  percentDone: "complete",
  progress: (done: number, total: number) =>
    `${done} of ${total} exercises solved`,
  start: "Start the course",
  continueTo: (id: string) => `Continue: exercise ${id}`,
  allSolved: "You solved every exercise.",
  readFromStart: "Read again from the start",
  publicStart: "Start reading: lesson 1",
  solvedOf: (done: number, total: number) => `${done} of ${total} solved`,
  noLessons: "This course has no lessons yet.",
  noLessonsHelp:
    "rising found no lessons in the course folder. Add one, then run rising read again.",
  toCourses: "See the other courses",
};

export type Words = typeof en;

const es: Words = {
  copy: "Copiar",
  copied: "Copiado",
  failed: "No se pudo cargar el curso.",
  theme: "Cambiar el tema",
  openOutline: "Abrir el índice",
  closeOutline: "Cerrar el índice",
  toCourse: "Volver al curso",
  disconnected:
    "rising read se detuvo. Vuelve a ejecutarlo para ver tu avance.",
  readOnlyLine: "Copia de solo lectura",
  installRising: "Instala rising",
  runBefore: "y ejecuta",
  toDoExercises: "para hacer los ejercicios.",
  unit: (n) => `Unidad ${n}`,
  lessons: plural("lección", "lecciones"),
  exercises: plural("ejercicio", "ejercicios"),
  sections: plural("sección", "secciones"),
  lessonMeta: (n, total) => `Lección ${n} de ${total}`,
  exercisesTitle: "Ejercicios",
  exercisesLead: "Se resuelven en tu editor y se comprueban en tu terminal.",
  solved: "Resuelto",
  next: "Siguiente",
  ctaStart: "Empezar:",
  ctaContinue: "Continuar:",
  ctaPublic: "Empezar por",
  nextLesson: "Siguiente lección:",
  exercise: (id) => `Ejercicio ${id}`,
  of: "de",
  pullTitle: "Descarga el ejercicio",
  editTitle: "Resuélvelo en tu editor",
  editBefore: "Abre la carpeta",
  editAfter: "en tu editor y haz lo que pide la tarea.",
  testTitle: "Compruébalo",
  watchBefore: "Con",
  watchAfter: "se vuelve a comprobar cada vez que guardas.",
  waitingTitle: "Esperando tu primer",
  waitingSub: "Esta página se actualiza sola cuando lo ejecutes.",
  solvedSub: "pasó en tu máquina.",
  offlineTitle: "Sin conexión con rising read",
  offlineSub: (solved) =>
    `Último estado conocido: ${solved ? "resuelto" : "sin resolver"}.`,
  hintsLead: (n) =>
    n === 1
      ? "¿Te atascaste? Hay una pista."
      : `¿Te atascaste? Hay ${n} pistas, una a la vez.`,
  showHint: (i) => `Ver la pista ${i}`,
  lesson: (n) => `Lección ${n}`,
  nextTo: "Siguiente:",
  courseHome: "Inicio del curso",
  missing: "Este paso no existe.",
  missingHelp: (course) =>
    `La dirección no lleva a ninguna lección ni ejercicio de ${course}.`,
  language: "Español",
  percentDone: "completado",
  progress: (done, total) => `${done} de ${total} ejercicios resueltos`,
  start: "Empezar el curso",
  continueTo: (id) => `Continuar: ejercicio ${id}`,
  allSolved: "Resolviste todos los ejercicios.",
  readFromStart: "Releer desde el inicio",
  publicStart: "Empezar a leer: lección 1",
  solvedOf: (done, total) => `${done} de ${total} resueltos`,
  noLessons: "Este curso todavía no tiene lecciones.",
  noLessonsHelp:
    "rising no encontró ninguna lección en la carpeta del curso. Añade una y vuelve a ejecutar rising read.",
  toCourses: "Ver los otros cursos",
};

export const words = { en, es };

export const catalog = {
  title: "Cursos de programación que se hacen en tu máquina.",
  /** The Catalog puts `rising` in code between these two. */
  leadBefore:
    "Lees la lección en el navegador, resuelves cada ejercicio en tu editor y",
  leadAfter: "lo comprueba en tu terminal. Sin cuenta y sin conexión.",
  lead: "Cursos que corren en tu máquina, sin cuenta y sin conexión. Lees cada lección, haces los ejercicios en tu editor y rising los corrige.",
  installTitle: "Instala rising en dos comandos",
  uvBefore: "Instala",
  uvAfter: ", el gestor de Python.",
  risingStep: "Instala rising.",
  afterBefore: "Después,",
  afterAfter: "abre el curso en tu navegador.",
  courses: "Cursos",
  coursesLead:
    "Léelos aquí. Los ejercicios se hacen con rising, en tu máquina.",
  english: "en inglés",
  footer:
    "Esta página es una copia de solo lectura. El avance solo existe en tu máquina.",
  theme: es.theme,
  copy: es.copy,
  copied: es.copied,
  lessons: es.lessons,
  exercises: es.exercises,
};
