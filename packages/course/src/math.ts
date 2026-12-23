import { spawnSync } from "node:child_process";

export type Formula = { display: boolean; source: string };

const MATH = /<math\b[\s\S]*?<\/math>/g;

// A stacked fraction in running text shrinks both parts and pushes the line
// apart, so a fraction inside an inline formula is set with a slash. A compound
// part keeps the parentheses Typst dropped when it parsed `(b - a)/n`.
// Typst's `inline(...)` asks for a text-size fraction, which a browser draws
// with tiny numerals inside a display formula, so it passes its argument through.
// MathML export drops `overline`, so it becomes an accent.
const PREAMBLE = `#let inline(x) = x
#show math.equation.where(block: false): it => {
  show math.frac: f => {
    let wrap(x) = if repr(x.func()) == "sequence" { $(#x)$ } else { x }
    $#wrap(f.num) slash #wrap(f.denom)$
  }
  it
}
#show math.overline: it => math.accent(it.body, "\\u{0304}")`;

// Typst writes an accent as a lone combining mark, which a browser draws beside or
// below its base. MathML places the spacing form of the mark over the base.
const SPACING_ACCENTS: Record<string, string> = {
  "\u0307": "\u02d9",
  "\u0308": "\u00a8",
  "\u0302": "\u02c6",
  "\u0303": "\u02dc",
  "\u0304": "\u00af",
  "\u20d7": "\u2192",
};
const LONE_MARK = /<mo>([\u0302-\u0308\u20d7])<\/mo>/g;

const spaced = (markup: string) =>
  markup.replace(LONE_MARK, (tag, mark: string) =>
    SPACING_ACCENTS[mark] ? `<mo>${SPACING_ACCENTS[mark]}</mo>` : tag,
  );

/** One `typst` run for a list of formulas. A formula Typst rejects fails the build. */
export function typst(formulas: Formula[]): string[] {
  if (formulas.length === 0) return [];
  for (const { source } of formulas)
    if (/\\[a-z]/i.test(source))
      throw new Error(
        `a backslash before a letter is LaTeX, which Typst prints as letters: ${source.trim()}`,
      );
  const document = [
    PREAMBLE,
    ...formulas.map(({ display, source }) =>
      display ? `$ ${source.trim()} $` : `$${source.trim()}$`,
    ),
  ].join("\n\n");
  const run = spawnSync(
    "typst",
    ["compile", "--features", "html", "--format", "html", "-", "-"],
    { input: document, encoding: "utf8", maxBuffer: 1 << 28 },
  );
  if (run.error)
    throw new Error(
      `math needs the typst binary on PATH: ${run.error.message}`,
    );
  if (run.status !== 0)
    throw new Error(`typst rejected a formula:\n${run.stderr}`);
  if (run.stderr.includes("was ignored during MathML export"))
    throw new Error(`typst left out part of a formula:\n${run.stderr}`);
  const found = run.stdout.match(MATH) ?? [];
  if (found.length !== formulas.length)
    throw new Error(
      `typst returned ${found.length} formulas for ${formulas.length}`,
    );
  return found.map(spaced);
}

/** Math-italic and other styled letters fold to the plain letter a terminal can show. */
function fold(letters: string): string {
  let out = "";
  for (const char of letters) {
    const code = char.codePointAt(0)!;
    if (code >= 0x1d400 && code <= 0x1d6a3) {
      // The 13 Latin alphabets of 52 letters; h of math italic sits at U+210E.
      const index = (code - 0x1d400) % 52;
      out += String.fromCharCode((index < 26 ? 65 : 97 - 26) + index);
    } else if (code >= 0x1d6e2 && code <= 0x1d6fa)
      out += String.fromCharCode(0x391 + code - 0x1d6e2);
    else if (code >= 0x1d6fc && code <= 0x1d714)
      out += String.fromCharCode(0x3b1 + code - 0x1d6fc);
    else if (code === 0x210e) out += "h";
    else out += char;
  }
  return out;
}

type Node = { name: string; attrs: string; kids: (Node | string)[] };

function parse(markup: string): Node {
  const root: Node = { name: "root", attrs: "", kids: [] };
  const stack = [root];
  const token = /<(\/?)([a-z]+)([^>]*?)(\/?)>|([^<]+)/g;
  for (const [, close, name, attrs, self, chars] of markup.matchAll(token)) {
    const top = stack[stack.length - 1]!;
    if (chars !== undefined) {
      const clean = chars.replace(/&lt;/g, "<").replace(/&gt;/g, ">");
      top.kids.push(clean.replace(/&amp;/g, "&"));
    } else if (close) stack.pop();
    else {
      const node: Node = { name: name!, attrs: attrs ?? "", kids: [] };
      top.kids.push(node);
      if (!self) stack.push(node);
    }
  }
  return root.kids[0] as Node;
}

const SUB = "₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎";
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾";
const PLAIN = "0123456789+-=()";

function script(body: string, table: string, mark: string): string {
  const clean = body.trim();
  const mapped = [...clean].map((char) => {
    const at = PLAIN.indexOf(char);
    return at < 0 ? undefined : table[at];
  });
  if (mapped.every(Boolean)) return mapped.join("");
  return /^\p{L}$/u.test(clean) ? `${mark}${clean}` : `${mark}(${clean})`;
}

const RELATIONS = new Set("=≈≠≡≤≥<>→←↔⇒⇔∈∉⊂⊆∼≃∝∣");

const wrap = (value: string) => (/^\w+$/.test(value) ? value : `(${value})`);

function show(node: Node | string): string {
  if (typeof node === "string") return fold(node);
  const kids = node.kids;
  const part = (index: number) => (kids[index] ? show(kids[index]!) : "");
  const all = () => kids.map(show).join("");
  switch (node.name) {
    case "mo": {
      const text = all();
      const binary =
        /^[+−×·±∓÷∘∪∩]$/.test(text) && !node.attrs.includes("prefix");
      return RELATIONS.has(text) || binary ? ` ${text} ` : text;
    }
    case "mspace":
      return /width="0\.(?:1|2)/.test(node.attrs) ? " " : "";
    case "mfrac": {
      return `${wrap(part(0))}/${wrap(part(1))}`;
    }
    case "msqrt":
      return `√(${all()})`;
    case "msub":
      return `${part(0)}${script(part(1), SUB, "_")}`;
    case "msup":
      return `${part(0)}${script(part(1), SUP, "^")}`;
    case "msubsup":
      return `${part(0)}${script(part(1), SUB, "_")}${script(part(2), SUP, "^")}`;
    case "mover":
      return node.attrs.includes("accent")
        ? `${part(0)}${accent(part(1))}`
        : `${part(0)}^${part(1)}`;
    case "munder":
      return `${part(0)}_${part(1)}`;
    case "munderover":
      return `${part(0)}_${part(1)}^${part(2)}`;
    case "mtr":
      return kids.map(show).join(", ");
    case "mtable":
      return `[${kids.map(show).join("; ")}]`;
    case "meta":
      return "";
    default:
      return all();
  }
}

const ACCENTS: Record<string, string> = {
  "→": "⃗",
  "˙": "̇",
  "¨": "̈",
  "^": "̂",
  ˆ: "̂",
  "¯": "̄",
  "~": "̃",
  "˜": "̃",
};

function accent(mark: string): string {
  return ACCENTS[mark] ?? mark;
}

/** The formula as plain text, for places that show Markdown source such as a terminal. */
export function flatten(markup: string): string {
  return show(parse(markup)).replace(/\s+/g, " ").trim();
}
