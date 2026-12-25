import c from "@shikijs/langs/c";
import css from "@shikijs/langs/css";
import julia from "@shikijs/langs/julia";
import jsx from "@shikijs/langs/jsx";
import python from "@shikijs/langs/python";
import shellscript from "@shikijs/langs/shellscript";
import toml from "@shikijs/langs/toml";
import {
  createCssVariablesTheme,
  createHighlighterCoreSync,
  type ThemedToken,
} from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

/** The label each fence language shows, and the grammar that colours it. A fence whose
 * first word is missing here fails the build, so no block renders uncoloured. */
const SHOWN = {
  c: { label: "C", grammar: "c" },
  css: { label: "CSS", grammar: "css" },
  jsx: { label: "JSX", grammar: "jsx" },
  julia: { label: "Julia", grammar: "julia" },
  python: { label: "Python", grammar: "python" },
  sh: { label: "Shell", grammar: "shellscript" },
  toml: { label: "TOML", grammar: "toml" },
} as const;

/** Program output and other plain text: no colours, no label. */
const PLAIN = "text";

/** The fence words a code block may start with, as a fault message lists them. */
export const MARKS = [...Object.keys(SHOWN), PLAIN].join(", ");

export function isMarked(info: string): boolean {
  const word = info.split(/\s+/)[0] ?? "";
  return word === PLAIN || Object.hasOwn(SHOWN, word);
}

/** The theme names each token's kind in its colour, `var(--code-token-KIND)`, and the
 * renderer turns that into `data-token="KIND"`, so the site's CSS owns the palette. */
const theme = createCssVariablesTheme({
  name: "rising",
  variablePrefix: "--code-",
});
const KIND = /^var\(--code-token-([a-z-]+)\)$/;

const shiki = createHighlighterCoreSync({
  themes: [theme],
  langs: [c, css, julia, jsx, python, shellscript, toml],
  engine: createJavaScriptRegexEngine(),
});

function escape(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

/** The shell grammar scopes a bare argument as a string, which would colour whole
 * commands; arguments stay in the text colour so the command name stands out. */
function isArgument(explanation: ThemedToken["explanation"]): boolean {
  return (explanation ?? []).some(({ scopes }) =>
    scopes.some(({ scopeName }) =>
      scopeName.startsWith("string.unquoted.argument"),
    ),
  );
}

/** A fence as a framed `<pre>`, built whole here so the page does not shift when the
 * site adds the copy button to the frame's bar, or to the frame of a plain block. Its
 * info string's first word names the language; the rest, such as `no-run`, is for the
 * verifier. */
export function highlight(code: string, info: string): string {
  if (!isMarked(info))
    throw new Error(
      `A code block is marked \`${info}\`. Mark it ${MARKS}, or add the language to SHOWN in highlight.ts.`,
    );
  const word = info.split(/\s+/)[0]!;
  if (word === PLAIN)
    return `<div data-code="plain"><pre tabindex="0"><code>${escape(code)}</code></pre></div>\n`;
  const { label, grammar } = SHOWN[word as keyof typeof SHOWN];
  const tokens = shiki.codeToTokensBase(code.replace(/\n$/, ""), {
    lang: grammar,
    theme: "rising",
    includeExplanation: "scopeName",
    // The default stops a line after 500 ms, so a busy machine changes the output.
    tokenizeTimeLimit: 0,
  });
  const lines = tokens.map((line) =>
    line
      .map(({ content, color, explanation }) => {
        const kind = isArgument(explanation)
          ? undefined
          : color?.match(KIND)?.[1];
        return kind
          ? `<span data-token="${kind}">${escape(content)}</span>`
          : escape(content);
      })
      .join(""),
  );
  return `<div data-code="${word}"><div data-bar><span>${label}</span></div><pre tabindex="0"><code>${lines.join("\n")}\n</code></pre></div>\n`;
}
