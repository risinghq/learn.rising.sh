import { expect, test } from "bun:test";
import { BASE } from "./browser";

test("a course file answers with the bytes a player asks for", async () => {
  const page = await (await fetch(`${BASE}/git`)).text();
  const [path] = /\/api\/v1\/courses\/git\/\w+\/art\/cover\.webp/.exec(page)!;
  const ask = (range: string) =>
    fetch(`${BASE}${path}`, { headers: { range } });

  const whole = new Uint8Array(
    await (await fetch(`${BASE}${path}`)).arrayBuffer(),
  );
  const middle = await ask("bytes=100-199");
  expect(middle.status).toBe(206);
  expect(middle.headers.get("content-range")).toBe(
    `bytes 100-199/${whole.length}`,
  );
  expect(new Uint8Array(await middle.arrayBuffer())).toEqual(
    whole.slice(100, 200),
  );

  const rest = await ask(`bytes=${whole.length - 5}-`);
  expect(rest.status).toBe(206);
  expect((await rest.arrayBuffer()).byteLength).toBe(5);

  expect((await ask(`bytes=${whole.length}-`)).status).toBe(416);
});
