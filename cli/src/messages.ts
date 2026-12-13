const messages = {
  help: `rising: courses from learn.rising.sh on your machine.

  rising pull COURSE/EXERCISE [--force]   create an exercise, such as git/three-places
  rising next [COURSE]                    create the first unsolved exercise
  rising test                             check the exercise you are in
  rising watch [COURSE/EXERCISE]          check again after each change
  rising show [COURSE/EXERCISE]           print the task
  rising hint [COURSE/EXERCISE]           print the hints
  rising reset [COURSE/EXERCISE]          delete your work and create it again
  rising list [COURSE]                    list the courses, or one course's exercises
  rising update                           move this course to its latest revision
  rising python [--course C] ARGS         run the course's Python, with its packages
  rising login | logout | sync            keep your progress in your account`,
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
  grader_failed: "The checker failed:\n{why}",
  grader_slow: "The checker did not finish in time.",
  no_course: "{slug}: there is no course with that name.",
  no_python: "{slug} does not use Python.",
  bad_ref: "{ref}: use course/exercise, such as git/three-places.",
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

export function say(
  key: keyof typeof messages,
  values: Record<string, string | number> = {},
): string {
  return messages[key].replace(/\{(\w+)\}/g, (whole: string, name: string) => {
    const value = values[name];
    return value === undefined ? whole : String(value);
  });
}
