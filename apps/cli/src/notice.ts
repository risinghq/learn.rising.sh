// What `rising` tells the learner beside a command's result: a missing tool, a first-time setup,
// an ended session. A command prints it on stderr; the app shows it on its status line.

let listener = (line: string): void => {
  console.error(line);
};

export function notice(line: string): void {
  listener(line);
}

export function onNotice(next: (line: string) => void): void {
  listener = next;
}
