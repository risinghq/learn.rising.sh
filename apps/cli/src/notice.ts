let listener = (line: string): void => {
  console.error(line);
};

export function notice(line: string): void {
  listener(line);
}

export function onNotice(next: (line: string) => void): void {
  listener = next;
}
