import type { ParentProps } from "solid-js";
import { HydrationScript } from "@solidjs/web";
import figtree from "@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2?url";
import { FLAME } from "./components/Icons";
import { PREFERENCES_SCRIPT } from "./lib/preferences";

const FAVICON = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><style>path{fill:#000}@media(prefers-color-scheme:dark){path{fill:#fff}}</style><path fill-rule="evenodd" d="${FLAME}"/></svg>`,
)}`;

/**
 * Chromium fetches the server-rendered page of a link the pointer rests on, so the click
 * opens it from the cache. Other browsers ignore the script. A link that signs in, calls
 * the API, downloads a binary or carries a query changes state or is not a page, so it is
 * left out.
 */
const SPECULATION = JSON.stringify({
  prefetch: [
    {
      where: {
        and: [
          { href_matches: "/*" },
          {
            not: {
              or: [
                { href_matches: "/api/*" },
                { href_matches: "/dl/*" },
                { href_matches: "/signin*" },
                { href_matches: "/device*" },
                { href_matches: "/*\\?*" },
                { selector_matches: "[download], [target=_blank]" },
              ],
            },
          },
        ],
      },
      eagerness: "moderate",
    },
  ],
});

export default function Document(props: ParentProps) {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, interactive-widget=resizes-content"
        />
        <link rel="icon" type="image/svg+xml" href={FAVICON} />
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          crossorigin="anonymous"
          href={figtree}
        />
        <script type="speculationrules" innerHTML={SPECULATION} />
        <script innerHTML={PREFERENCES_SCRIPT} />
        <HydrationScript />
      </head>
      <body>{props.children}</body>
    </html>
  );
}
