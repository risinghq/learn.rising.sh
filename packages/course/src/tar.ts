// A ustar archive writer with no Node imports, so the site Worker builds a runner's input with the
// same code that packs a course.

export type File = { path: string; body: Uint8Array };

const encoder = new TextEncoder();

function field(
  block: Uint8Array,
  offset: number,
  length: number,
  text: string,
) {
  const bytes = encoder.encode(text);
  if (bytes.length > length) throw new Error(`tar field too long: ${text}`);
  block.set(bytes, offset);
}

/** Shell scripts run as they are: a check, a setup or a helper. */
export function mode(path: string): number {
  return path.endsWith(".sh") ? 0o755 : 0o644;
}

function octal(value: number, length: number): string {
  return value.toString(8).padStart(length - 1, "0");
}

/** A ustar path: a name of up to 100 bytes, with the rest of the path in the 155-byte prefix. */
function split(path: string): [string, string] {
  if (encoder.encode(path).length <= 100) return ["", path];
  for (
    let cut = path.indexOf("/");
    cut !== -1;
    cut = path.indexOf("/", cut + 1)
  ) {
    const [prefix, name] = [path.slice(0, cut), path.slice(cut + 1)];
    if (
      encoder.encode(prefix).length <= 155 &&
      encoder.encode(name).length <= 100
    )
      return [prefix, name];
  }
  throw new Error(`path too long for a tar header: ${path}`);
}

function header(file: File): Uint8Array {
  const block = new Uint8Array(512);
  const [prefix, name] = split(file.path);
  field(block, 0, 100, name);
  field(block, 100, 8, octal(mode(file.path), 8));
  field(block, 108, 8, octal(0, 8));
  field(block, 116, 8, octal(0, 8));
  field(block, 124, 12, octal(file.body.length, 12));
  field(block, 136, 12, octal(0, 12));
  field(block, 148, 8, "        ");
  field(block, 156, 1, "0");
  field(block, 257, 6, "ustar\0");
  field(block, 263, 2, "00");
  field(block, 345, 155, prefix);
  const sum = block.reduce((total, byte) => total + byte, 0);
  field(block, 148, 8, `${octal(sum, 7)}\0 `);
  return block;
}

/** A plain ustar archive of the files, in their order. */
export function tar(files: File[]): Uint8Array {
  const parts: Uint8Array[] = [];
  for (const file of files) {
    parts.push(
      header(file),
      file.body,
      new Uint8Array((512 - (file.body.length % 512)) % 512),
    );
  }
  parts.push(new Uint8Array(1024));
  const out = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}
