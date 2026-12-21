import {
  chromium,
  type Browser,
  type BrowserContext,
  type Page,
} from "playwright-core";

export const BASE = process.env.E2E_URL ?? "http://localhost:5173";
const LESSON = `${BASE}/computational-physics/roundoff`;

let browser: Promise<Browser> | undefined;

/** One browser serves every test file; Playwright closes it when the process exits. */
function launch(): Promise<Browser> {
  browser ??= chromium.launch({
    executablePath: process.env.E2E_CHROME ?? "/usr/bin/google-chrome",
  });
  return browser;
}

/** Signs a context in as one of the learners `scripts/fixtures.ts` seeds. */
export async function signIn(
  context: BrowserContext,
  learner: string,
): Promise<void> {
  const line = process.env.E2E_LEARNERS?.split("\n").find((entry) =>
    entry.startsWith(`${learner}\t`),
  );
  if (!line) throw new Error(`E2E_LEARNERS names no ${learner}`);
  const [name, value] = line.split("\t")[1]!.split("=", 2);
  await context.addCookies([{ name: name!, value: value!, url: BASE }]);
}

/** A fresh context has empty localStorage, so each test starts as a new learner. */
export async function open(
  path = LESSON,
  viewport = { width: 1280, height: 800 },
): Promise<{ page: Page; context: BrowserContext }> {
  const context = await (await launch()).newContext({ viewport });
  const page = await context.newPage();
  await page.goto(path.startsWith("http") ? path : `${BASE}${path}`, {
    waitUntil: "networkidle",
  });
  return { page, context };
}
