/** Where the published courses live in the bucket and on the site; imports nothing. */

export const INDEX_KEY = "courses/index.json";

export const PACK_ARCHIVE = "course.tar.gz";
export const PACK_MANIFEST = "course.json";
/** Raise it with any change to the pack that an older `rising` cannot read. */
export const PACK_FORMAT = 1;
export const CONTENT = "content.json";

const SERVED: [RegExp, string][] = [
  [/^(course|content)\.json$/, "application/json"],
  [/^course\.tar\.gz$/, "application/gzip"],
  [/^figures\/[\w-]+\.js$/, "text/javascript; charset=utf-8"],
  [/^art\/[\w-]+\.webp$/, "image/webp"],
  [/^intro\.mp4$/, "video/mp4"],
  [/^intro\.vtt$/, "text/vtt; charset=utf-8"],
  [/^intro\.webp$/, "image/webp"],
];

const ASSETS: Record<string, string> = {
  css: "text/css; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  woff2: "font/woff2",
};

/** Undefined for a file no build of the site puts under `/assets/`. */
export function assetType(name: string): string | undefined {
  return ASSETS[/^[\w.-]+\.(\w+)$/.exec(name)?.[1] ?? ""];
}

export function assetKey(name: string): string {
  return `assets/${name}`;
}

/** A course slug, revision or exercise name: safe in a bucket key, a URL and a path. */
export function isName(value: unknown): value is string {
  return typeof value === "string" && /^[\w-]{1,100}$/.test(value);
}

/** Undefined for a file the site does not serve. */
export function contentType(file: string): string | undefined {
  return SERVED.find(([pattern]) => pattern.test(file))?.[1];
}

export function folderKey(slug: string, revision: string): string {
  return `courses/${slug}/${revision}`;
}

export function objectKey(
  slug: string,
  revision: string,
  file: string,
): string {
  return `${folderKey(slug, revision)}/${file}`;
}

export function fileUrl(slug: string, revision: string, file: string): string {
  return `/api/v1/${objectKey(slug, revision, file)}`;
}
