/** Reads what a learner typed as a number: "9", "-0.5", "1e-3", "3,5" and "1/4" all parse. */
export function parseNumber(text: string): number | undefined {
  const clean = text.trim().replace(",", ".").replace(/\s+/g, "");
  const fraction = /^(-?[\d.]+)\/([\d.]+)$/.exec(clean);
  const value = fraction
    ? Number(fraction[1]) / Number(fraction[2])
    : Number(clean);
  return clean !== "" && Number.isFinite(value) ? value : undefined;
}

/** True when `text` is within `tolerance` of `answer`; a relative tolerance is a fraction of it. */
export function isCloseTo(
  text: string,
  answer: number,
  tolerance: { absolute?: number; relative?: number },
): boolean {
  const value = parseNumber(text);
  if (value === undefined) return false;
  const allowed = Math.max(
    tolerance.absolute ?? 0,
    Math.abs(answer) * (tolerance.relative ?? 0),
  );
  return Math.abs(value - answer) <= allowed + 1e-12;
}
