/**
 * Cuts a command at its flags, which land at the odd places. A browser may break a line
 * after a hyphen, so a page wraps each flag to keep `--` with its word.
 */
export const cutFlags = (code: string): string[] =>
  code.split(/((?<![\w-])--?[a-z][\w-]*)/i);
