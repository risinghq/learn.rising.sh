export type Anchor = { quote: string; prefix: string; suffix: string };

const CONTEXT = 32;

/** The quote with the text around it, so the same words elsewhere on the page do not match. */
export function anchorAt(text: string, start: number, end: number): Anchor {
  return {
    quote: text.slice(start, end),
    prefix: text.slice(Math.max(0, start - CONTEXT), start),
    suffix: text.slice(end, end + CONTEXT),
  };
}

function common(a: string, b: string, fromEnd: boolean): number {
  let n = 0;
  while (
    n < a.length &&
    n < b.length &&
    (fromEnd ? a[a.length - 1 - n] === b[b.length - 1 - n] : a[n] === b[n])
  )
    n++;
  return n;
}

/**
 * Finds the quote again after the lesson text changed. Of every place the quote occurs, the
 * one whose surrounding text agrees most wins. Returns the start offset, or undefined when the
 * quote is gone.
 */
export function locate(text: string, anchor: Anchor): number | undefined {
  if (!anchor.quote) return undefined;
  let best: number | undefined;
  let score = -1;
  for (
    let at = text.indexOf(anchor.quote);
    at !== -1;
    at = text.indexOf(anchor.quote, at + 1)
  ) {
    const before = text.slice(Math.max(0, at - CONTEXT), at);
    const after = text.slice(
      at + anchor.quote.length,
      at + anchor.quote.length + CONTEXT,
    );
    const fit =
      common(before, anchor.prefix, true) + common(after, anchor.suffix, false);
    if (fit > score) {
      score = fit;
      best = at;
    }
  }
  return best;
}
