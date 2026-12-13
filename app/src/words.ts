// A key ending in Before, Middle or After surrounds code or a link the screen adds.

const plural = (one: string, many: string) => (n: number) =>
  `${n} ${n === 1 ? one : many}`;

export const words = {
  copy: "Copy",
  copied: "Copied",
  failed: "The course could not be loaded.",
  theme: "Switch theme",
  openOutline: "Open the contents",
  closeOutline: "Close the contents",
  toCourse: "Back to the course",
  toCatalog: "All courses",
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
  noRisingLink: "Install it with one command.",
  terminalTitle: "In your terminal",
  watchBefore: "Open the folder in your editor and solve the task.",
  watchMiddle:
    "checks your code now and every time you save, until it passes. To check just once, run",
  solved: "Solved",
  waitingTitle: "Waiting for your solution",
  waitingSub: "This page updates on its own when the check passes.",
  solvedSub: "The check passed on your machine.",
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
};

export type Words = typeof words;

/** The page where a learner signs in and lets `rising` act for their account. */
export const device = {
  title: "Connect your terminal",
  signInLead: "Sign in to keep your progress in your account.",
  github: "Continue with GitHub",
  google: "Continue with Google",
  signedInAs: (name: string) => `Signed in as ${name}.`,
  askLead: "Enter the code rising shows in your terminal.",
  codeLabel: "Code",
  next: "Continue",
  pendingLead:
    "rising, in your terminal, asks for access to your account with this code:",
  warning:
    "Approve only if you ran rising yourself and your terminal shows this same code. If someone sent you this link, deny it.",
  approve: "Approve",
  deny: "Deny",
  approved:
    "Done. Go back to your terminal: rising is now connected to your account.",
  denied: "You denied access. The terminal is not connected.",
  done: "This code was already used. If that wasn't you, run rising logout in your terminal.",
  invalid:
    "That code doesn't exist. Check that it is the one your terminal shows.",
  expired: "That code expired. Run rising login again to get a new one.",
  failed: "That didn't work. Reload the page and try again.",
};

export const catalog = {
  description:
    "Programming courses you do on your machine: read the lesson in the browser and solve the exercises in your editor.",
  courses: "Courses",
  start: "Start with",
  howTitle: "How to start",
  howLead:
    "You read the lessons here. You do the exercises on your machine with rising, our terminal tool.",
  risingStep: "Install it with this command, which also updates it:",
  afterBefore: "Then list a course's exercises with",
  afterAfter: "and pull each one with rising pull.",
  linksTitle: "Links",
  source: "Source on GitHub",
  failed: "The page could not be loaded.",
  theme: words.theme,
  copy: words.copy,
  copied: words.copied,
  lessons: words.lessons,
  exercises: words.exercises,
};
