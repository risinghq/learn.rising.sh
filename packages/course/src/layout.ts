/** Where the published courses live in the bucket and on the site; imports nothing. */

export const INDEX_KEY = "courses/index.json";

export const PACK_ARCHIVE = "course.tar.gz";
export const PACK_MANIFEST = "course.json";
export const CONTENT = "content.json";

export const CLI_CLIENT_ID = "rising-cli";

const SERVED: [RegExp, string][] = [
  [/^(course|content)\.json$/, "application/json"],
  [/^course\.tar\.gz$/, "application/gzip"],
  [/^figures\/[\w-]+\.js$/, "text/javascript; charset=utf-8"],
];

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
