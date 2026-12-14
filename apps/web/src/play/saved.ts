import type { Files } from "./protocol";

/** A playground's edits are stored under a hash of its lesson code, so a revised lesson starts
 * from its new code instead of an old draft. */
function storageKey(original: Files): string {
  let hash = 0x811c9dc5;
  for (const char of JSON.stringify(original)) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193);
  }
  return `playground:${(hash >>> 0).toString(36)}`;
}

/** The hash parameter that carries the shared code of the page's `index`th playground. */
function shareKey(index: number): string {
  return `playground-${index + 1}`;
}

function matches(original: Files, value: unknown): value is Files {
  if (typeof value !== "object" || value === null) return false;
  const names = Object.keys(original);
  return (
    Object.keys(value).length === names.length &&
    names.every((name) => typeof (value as Files)[name] === "string")
  );
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function base64UrlToBytes(text: string): Uint8Array<ArrayBuffer> {
  const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function pipe(
  bytes: BlobPart,
  transform: CompressionStream | DecompressionStream,
) {
  return new Response(
    new Blob([bytes]).stream().pipeThrough(transform),
  ).arrayBuffer();
}

export async function shareUrl(index: number, files: Files): Promise<string> {
  const packed = await pipe(
    JSON.stringify(files),
    new CompressionStream("deflate-raw"),
  );
  const url = new URL(location.href);
  url.hash = new URLSearchParams({
    [shareKey(index)]: bytesToBase64Url(new Uint8Array(packed)),
  }).toString();
  return url.href;
}

async function shared(
  index: number,
  original: Files,
): Promise<Files | undefined> {
  const packed = new URLSearchParams(location.hash.slice(1)).get(
    shareKey(index),
  );
  if (!packed) return undefined;
  try {
    const text = await new Response(
      await pipe(
        base64UrlToBytes(packed),
        new DecompressionStream("deflate-raw"),
      ),
    ).text();
    const files: unknown = JSON.parse(text);
    return matches(original, files) ? files : undefined;
  } catch {
    return undefined;
  }
}

function stored(original: Files): Files | undefined {
  try {
    const files: unknown = JSON.parse(
      localStorage.getItem(storageKey(original)) ?? "null",
    );
    return matches(original, files) ? files : undefined;
  } catch {
    return undefined;
  }
}

/** The code a playground opens with: a shared link's, then the learner's saved edits, then the
 * lesson's. */
export async function opening(index: number, original: Files): Promise<Files> {
  return (await shared(index, original)) ?? stored(original) ?? original;
}

/** Drops a shared link's code from the address, so a reload opens the learner's own. */
export function forgetShared(index: number): void {
  const params = new URLSearchParams(location.hash.slice(1));
  if (!params.has(shareKey(index))) return;
  params.delete(shareKey(index));
  const url = new URL(location.href);
  url.hash = params.toString();
  history.replaceState(history.state, "", url);
}

export function save(original: Files, files: Files): void {
  const key = storageKey(original);
  const same = Object.keys(original).every(
    (name) => original[name] === files[name],
  );
  if (same) localStorage.removeItem(key);
  else localStorage.setItem(key, JSON.stringify(files));
}
