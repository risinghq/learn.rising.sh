/**
 * Build a course video's page for the renderer, with its captions and labels:
 * bun src/build.ts COURSE MEDIA_DIR
 *
 * Reads MEDIA_DIR/cut/voice.mp3 and words.json. Writes the page to
 * MEDIA_DIR/work, and intro.vtt, scenes.srt and cuts.txt to MEDIA_DIR/cut.
 */
import { copyFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import solid from "@solidjs/vite-plugin";
import { build } from "vite";
import { captions, cuts, labels, type Word } from "./captions.ts";
import { LEAD, type Storyboard } from "./storyboard.ts";

/** The renderer reads the size, the length and the sound from the page's markup. */
function page(board: Storyboard) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <link rel="stylesheet" href="video.css" />
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${board.seconds}" data-width="1920" data-height="1080" data-fps="30">
      <audio id="voice" src="voice.mp3" data-start="${LEAD}" data-track-index="1"></audio>
    </div>
    <script src="gsap.min.js"></script>
    <script src="video.js"></script>
  </body>
</html>
`;
}

/** One script and one stylesheet, with the fonts and pictures inside them. */
async function bundle(course: string, outDir: string) {
  await build({
    configFile: false,
    logLevel: "warn",
    root: resolve(import.meta.dir, ".."),
    plugins: [solid()],
    define: { "process.env.NODE_ENV": '"production"' },
    css: { modules: { localsConvention: "camelCaseOnly" } },
    build: {
      outDir,
      emptyOutDir: false,
      lib: {
        entry: resolve(import.meta.dir, course, "index.tsx"),
        formats: ["iife"],
        name: "video",
        fileName: () => "video.js",
        cssFileName: "video",
      },
      // The renderer's lint reads video.js, and refuses the clock inside GSAP.
      rollupOptions: {
        external: ["gsap"],
        output: { globals: { gsap: "gsap" } },
      },
    },
  });
}

const [course, media] = process.argv.slice(2);
if (!course || !media) throw new Error("usage: build.ts COURSE MEDIA_DIR");

const work = resolve(media, "work");
const cut = resolve(media, "cut");
const { storyboard } = (await import(`./${course}/storyboard.ts`)) as {
  storyboard: Storyboard;
};
const words = (await Bun.file(join(cut, "words.json")).json()) as Word[];

await Promise.all([
  bundle(course, work),
  copyFile(join(cut, "voice.mp3"), join(work, "voice.mp3")),
  copyFile(
    fileURLToPath(import.meta.resolve("gsap/dist/gsap.min.js")),
    join(work, "gsap.min.js"),
  ),
  Bun.write(join(work, "index.html"), page(storyboard)),
  Bun.write(join(cut, "intro.vtt"), captions(words)),
  Bun.write(join(cut, "scenes.srt"), labels(storyboard)),
  Bun.write(join(cut, "cuts.txt"), cuts(storyboard)),
]);

console.log(`PASS build ${course}: ${storyboard.scenes.length} scenes`);
