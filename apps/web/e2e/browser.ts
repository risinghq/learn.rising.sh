import {
  chromium,
  type Browser,
  type BrowserContext,
  type Page,
  webkit,
} from "playwright-core";

export const BASE = process.env.E2E_URL ?? "http://localhost:5173";
const LESSON = `${BASE}/computational-physics/roundoff`;

let browser: Promise<Browser> | undefined;

/**
 * One browser serves every test file; Playwright closes it when the process exits.
 * `E2E_WEBKIT` is the address of a Playwright server, whose WebKit then replaces Chrome.
 */
function launch(): Promise<Browser> {
  const server = process.env.E2E_WEBKIT;
  browser ??= server
    ? webkit.connect(server)
    : chromium.launch({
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

/** Solid's other warnings, such as SILENT_HOLD, depend on how long a request took. */
const DIAGNOSTIC = /STRICT_READ|hydration/i;

/**
 * A fresh context has empty localStorage, so each test starts as a new learner.
 * `diagnostics` collects what Solid warns about on any page of the context.
 */
export async function open(
  path = LESSON,
  viewport = { width: 1280, height: 800 },
): Promise<{ page: Page; context: BrowserContext; diagnostics: string[] }> {
  const context = await (await launch()).newContext({ viewport });
  const diagnostics: string[] = [];
  context.on("console", (message) => {
    if (DIAGNOSTIC.test(message.text()))
      diagnostics.push(`${message.page()?.url()}: ${message.text()}`);
  });
  const page = await context.newPage();
  await page.goto(path.startsWith("http") ? path : `${BASE}${path}`, {
    waitUntil: "networkidle",
  });
  return { page, context, diagnostics };
}
