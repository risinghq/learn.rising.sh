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
  toCatalog: "All courses",
  disconnected: "rising read stopped. Run it again to see your progress.",
  unit: (n: number) => `Unit ${n}`,
  lessons: plural("lesson", "lessons"),
  exercises: plural("exercise", "exercises"),
  percentDone: "complete",
  start: "Start with",
  continue: "Continue with",
  review: "Read it again from",
  practiceTitle: "Your turn",
  practiceLead:
    "Each exercise runs on your machine. You pull it with rising, solve it in your editor, and rising tells you when it works.",
  noRisingBefore: "Don't have rising yet?",
  noRisingLink: "Install it in two commands.",
  terminalTitle: "In your terminal",
  watchBefore: "Open the folder in your editor and solve the task.",
  watchMiddle:
    "checks your code now and every time you save, until it passes. To check just once, run",
  solved: "Solved",
  waitingTitle: "Waiting for your solution",
  waitingSub: "This page updates on its own when the check passes.",
  solvedSub: "The check passed on your machine.",
  offlineTitle: "rising read is not running",
  offlineSub: (solved: boolean) =>
    `Last time we checked, it was ${solved ? "solved" : "not solved yet"}.`,
  hintsLead: (n: number) =>
    n === 1 ? "Stuck? There's one hint." : `Stuck? There are ${n} hints.`,
  showHint: (i: number) => `Show hint ${i}`,
  previous: "Previous",
  next: "Next",
  missing: "This page doesn't exist.",
  missingHelp: (course: string) =>
    `The address doesn't lead to any lesson or exercise in ${course}.`,
  allSolved: "You solved every exercise. Well done.",
  noLessons: "This course has no lessons yet.",
  noLessonsHelp:
    "rising found no lessons in the course folder. Add one, then run rising read again.",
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
  toCatalog: "Todos los cursos",
  disconnected:
    "rising read se detuvo. Vuelve a ejecutarlo para ver tu avance.",
  unit: (n) => `Unidad ${n}`,
  lessons: plural("lección", "lecciones"),
  exercises: plural("ejercicio", "ejercicios"),
  percentDone: "completado",
  start: "Empezar por",
  continue: "Seguir con",
  review: "Repasar desde",
  practiceTitle: "Ahora te toca",
  practiceLead:
    "Cada ejercicio se hace en tu máquina. Lo descargas con rising, lo resuelves en tu editor y rising te avisa cuando funciona.",
  noRisingBefore: "¿Todavía no tienes rising?",
  noRisingLink: "Se instala con dos comandos.",
  terminalTitle: "En tu terminal",
  watchBefore:
    "Abre la carpeta en tu editor y resuelve lo que pide el enunciado.",
  watchMiddle:
    "comprueba tu código ahora y cada vez que guardas, hasta que pase. Para comprobarlo una sola vez, usa",
  solved: "Resuelto",
  waitingTitle: "Esperando tu solución",
  waitingSub: "Esta página se actualiza sola cuando la comprobación pase.",
  solvedSub: "La comprobación pasó en tu máquina.",
  offlineTitle: "rising read no está corriendo",
  offlineSub: (solved) =>
    `La última vez que miramos, ${solved ? "estaba resuelto" : "todavía no estaba resuelto"}.`,
  hintsLead: (n) =>
    n === 1
      ? "¿Te atascaste? Hay una pista."
      : `¿Te atascaste? Hay ${n} pistas.`,
  showHint: (i) => `Ver la pista ${i}`,
  previous: "Anterior",
  next: "Siguiente",
  missing: "Esta página no existe.",
  missingHelp: (course) =>
    `La dirección no lleva a ninguna lección ni ejercicio de ${course}.`,
  allSolved: "Resolviste todos los ejercicios. ¡Bien hecho!",
  noLessons: "Este curso todavía no tiene lecciones.",
  noLessonsHelp:
    "rising no encontró ninguna lección en la carpeta del curso. Añade una y vuelve a ejecutar rising read.",
};

export const words = { en, es };

/** The page where a learner signs in and lets `rising` act for their account. */
export const device = {
  title: "Conectar la terminal",
  signInLead: "Inicia sesión para guardar tu avance en tu cuenta.",
  github: "Continuar con GitHub",
  google: "Continuar con Google",
  signedInAs: (name: string) => `Sesión iniciada como ${name}.`,
  askLead: "Escribe el código que muestra rising en tu terminal.",
  codeLabel: "Código",
  next: "Continuar",
  pendingLead:
    "rising, en tu terminal, pide acceso a tu cuenta con este código:",
  warning:
    "Aprueba solo si tú ejecutaste rising y tu terminal muestra este mismo código. Si alguien te envió este enlace, recházalo.",
  approve: "Aprobar",
  deny: "Rechazar",
  approved:
    "Listo. Vuelve a la terminal: rising ya está conectado a tu cuenta.",
  denied: "Rechazaste el acceso. La terminal no quedó conectada.",
  done: "Este código ya se usó. Si no fuiste tú, cierra la sesión de rising en tu terminal.",
  invalid: "Ese código no existe. Revisa que sea el que muestra tu terminal.",
  expired:
    "Ese código venció. Ejecuta rising login otra vez para obtener uno nuevo.",
  failed: "No se pudo completar. Recarga la página e inténtalo de nuevo.",
};

export const catalog = {
  description:
    "Cursos de programación que haces en tu máquina: lees la lección en el navegador y resuelves los ejercicios en tu editor.",
  courses: "Cursos",
  start: "Empezar por",
  english: "En inglés",
  howTitle: "Cómo empezar",
  howLead:
    "Las lecciones se leen aquí. Los ejercicios se hacen en tu máquina con rising, nuestra herramienta de terminal.",
  uvBefore: "Instala",
  uvAfter: ", el gestor de Python:",
  risingStep: "Instala rising:",
  afterBefore: "Abre un curso con",
  afterAfter: "y tu avance queda guardado en tu máquina.",
  linksTitle: "Enlaces",
  source: "Código fuente en GitHub",
  failed: "No se pudo cargar la página.",
  theme: es.theme,
  copy: es.copy,
  copied: es.copied,
  lessons: es.lessons,
  exercises: es.exercises,
};
