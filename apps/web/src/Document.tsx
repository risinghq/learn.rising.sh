import type { ParentProps } from "solid-js";
import { HydrationScript } from "@solidjs/web";
import { FLAME } from "./components/Icons";
import { PREFERENCES_SCRIPT } from "./lib/preferences";

const FAVICON = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><style>path{fill:#000}@media(prefers-color-scheme:dark){path{fill:#fff}}</style><path fill-rule="evenodd" d="${FLAME}"/></svg>`,
)}`;

export default function Document(props: ParentProps) {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" type="image/svg+xml" href={FAVICON} />
        <script innerHTML={PREFERENCES_SCRIPT} />
        <HydrationScript />
      </head>
      <body>{props.children}</body>
    </html>
  );
}
