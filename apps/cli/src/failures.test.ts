import { afterAll, beforeAll, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { login } from "./auth";
import { Fail } from "./fail";
import { open } from "./store";
import { around } from "./workspace";

const work = mkdtempSync(join(tmpdir(), "rising-failures-"));
const names = [
  "XDG_DATA_HOME",
  "XDG_CONFIG_HOME",
  "RISING_SITE",
  "RISING_COURSES",
] as const;
const before = names.map((name) => process.env[name]);

const site = Bun.serve({
  port: 0,
  fetch(request) {
    const path = new URL(request.url).pathname;
    if (path === "/api/auth/device/code")
      return Response.json({
        device_code: "d",
        user_code: "U",
        verification_uri_complete: "/device",
        expires_in: 5,
        interval: 0,
      });
    if (path === "/api/auth/device/token")
      return new Response("<html>Bad gateway</html>", { status: 502 });
    return new Response("Not found", { status: 404 });
  },
});

beforeAll(() => {
  Object.assign(process.env, {
    XDG_DATA_HOME: join(work, "data"),
    XDG_CONFIG_HOME: join(work, "config"),
    RISING_SITE: `http://localhost:${site.port}`,
  });
  delete process.env.RISING_COURSES;
});

afterAll(() => {
  names.forEach((name, index) => {
    const value = before[index];
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  });
  site.stop(true);
});

test("a revision the site lacks points at rising update", async () => {
  const failure = await open("course", "aaaaaaaaaaaa").catch((error) => error);
  expect(failure).toBeInstanceOf(Fail);
  expect(failure.message).toContain("no revision aaaaaaaaaaaa");
  expect(failure.message).toContain("rising update");
});

test("a sign-in poll answered with an error page is refused", async () => {
  const failure = await login().catch((error) => error);
  expect(failure).toBeInstanceOf(Fail);
  expect(failure.message).toContain("answered 502");
});

test("a workspace marker naming a path outside the cache is damaged", () => {
  const root = join(work, "workspace");
  mkdirSync(root);
  writeFileSync(
    join(root, ".rising.json"),
    JSON.stringify({ course: "../../escape", revision: "aaaaaaaaaaaa" }),
  );
  expect(() => around(root)).toThrow("is damaged");
});
