import type { ParentProps } from "solid-js";
import { HydrationScript } from "@solidjs/web";
import { THEME_SCRIPT } from "./theme";

// The HTML shell of every page. It ships no client JS. The theme script runs before the body
// paints, so a stored theme never flashes the other one.
export default function Document(props: ParentProps) {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script innerHTML={THEME_SCRIPT} />
        <HydrationScript />
      </head>
      <body>{props.children}</body>
    </html>
  );
}
