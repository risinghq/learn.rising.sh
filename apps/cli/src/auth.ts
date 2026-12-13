// The learner's account token, from the OAuth device flow (RFC 8628) that the site's Better Auth
// device plugin serves. The token stays in the config folder, readable by the learner alone.

import {
  chmodSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { dir } from "./dirs";
import { Fail } from "./fail";
import { call, json, refused, SITE } from "./site";

const CLIENT = "rising-cli";
const GRANT = "urn:ietf:params:oauth:grant-type:device_code";

function file(): string {
  return join(dir("config"), "auth.json");
}

export function token(): string | undefined {
  if (!existsSync(file())) return undefined;
  return (JSON.parse(readFileSync(file(), "utf8")) as { token: string }).token;
}

export function forget(): void {
  rmSync(file(), { force: true });
}

function keep(value: string): void {
  mkdirSync(dir("config"), { recursive: true });
  writeFileSync(file(), JSON.stringify({ token: value }) + "\n", {
    mode: 0o600,
  });
  chmodSync(file(), 0o600);
}

type Code = {
  device_code: string;
  user_code: string;
  verification_uri_complete: string;
  expires_in: number;
  interval: number;
};

type Answer = { access_token?: string; error?: string };

function sleep(seconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, seconds * 1000));
}

export async function login(): Promise<void> {
  const started = await call("/api/auth/device/code", {
    method: "POST",
    body: JSON.stringify({ client_id: CLIENT }),
  });
  if (!started.ok) throw refused(started.status);
  const code = json<Code>(started);
  const page = code.verification_uri_complete;
  const url = page.startsWith("/") ? `${SITE}${page}` : page;
  console.log(`Open ${url}\nand confirm the code ${code.user_code}.`);
  let wait = code.interval;
  const deadline = Date.now() + code.expires_in * 1000;
  while (Date.now() < deadline) {
    await sleep(wait);
    const polled = await call("/api/auth/device/token", {
      method: "POST",
      body: JSON.stringify({
        grant_type: GRANT,
        device_code: code.device_code,
        client_id: CLIENT,
      }),
    });
    const answer = json<Answer>(polled);
    if (answer.access_token) {
      keep(answer.access_token);
      console.log("Signed in. Your solved exercises go to your account.");
      return;
    }
    if (answer.error === "slow_down") wait += 5;
    else if (answer.error === "access_denied")
      throw new Fail("Sign-in was refused.");
    else if (answer.error !== "authorization_pending") break;
  }
  throw new Fail("The code expired. Run `rising login` again.");
}
