import type { Step } from "./types";

// Search engines cut a description near this length.
const LIMIT = 160;
const SHORTEST = 70;

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  nbsp: " ",
};

export function plain(html: string): string {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (whole, dec, hex, name) => {
      if (name) return ENTITIES[name] ?? whole;
      return String.fromCodePoint(dec ? Number(dec) : parseInt(hex, 16));
    })
    .replace(/\s+/g, " ")
    .trim();
}

function shorten(text: string): string {
  if (text.length <= LIMIT) return text;
  let whole = "";
  for (const sentence of text.split(/(?<=[.!?]) (?=\S)/)) {
    const next = whole ? `${whole} ${sentence}` : sentence;
    if (next.length > LIMIT) break;
    whole = next;
  }
  if (whole.length >= SHORTEST) return whole;
  return `${text.slice(0, LIMIT).replace(/[\s,;:]*\s\S*$/, "")}…`;
}

/** The opening prose of a lesson as plain text, for its description in search results. */
export function summary(steps: readonly Step[]): string {
  const paragraphs = steps
    .flatMap((step) => ("blocks" in step ? step.blocks : []))
    .flatMap((block) => (block.kind === "prose" ? [block.html] : []))
    .flatMap((html) => html.match(/<p>[\s\S]*?<\/p>/g) ?? [])
    .filter((paragraph) => !paragraph.includes("<math"))
    .map(plain)
    // A colon introduces a formula or a listing that the summary leaves out.
    .filter((text) => text && !text.endsWith(":"));
  return shorten(paragraphs.slice(0, 3).join(" "));
}
