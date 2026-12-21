/** The fences each kind of playground is built from: the first names its main file, and
 * each later one joins it as another file when it follows directly. */
export const PLAYGROUNDS = {
  react: [
    { fence: "jsx playground", file: "App.jsx" },
    { fence: "css playground", file: "styles.css" },
  ],
  python: [{ fence: "python playground", file: "main.py" }],
} as const;

export type PlaygroundKind = keyof typeof PLAYGROUNDS;

/** The playground whose main file this fence opens. */
export const playgroundOf = (fence = ""): PlaygroundKind | undefined =>
  (Object.keys(PLAYGROUNDS) as PlaygroundKind[]).find(
    (kind) => PLAYGROUNDS[kind][0].fence === fence,
  );

/** The fence of a commit graph that git commands rewrite; `git.ts` reads its body. */
export const GIT_PLAYGROUND = "git playground";

/** The Pyodide release a Python playground loads from its CDN. */
export const PYODIDE_VERSION = "314.0.8";

/** The packages of that release a lesson may import in a Python playground. Pyodide
 * names each package as its module. */
const BROWSER_PACKAGES = new Set([
  "matplotlib",
  "networkx",
  "numpy",
  "pandas",
  "scipy",
  "sympy",
]);

const IMPORT = /^\s*(?:import|from)\s+([A-Za-z_]\w*)/gm;

/** The course dependencies a Python playground imports that the browser cannot load.
 * Any other import is the standard library, or a module the verifier fails to find. */
export function unavailable(code: string, dependencies: string[]): string[] {
  const needed = new Set(dependencies);
  const imported = [...code.matchAll(IMPORT)].map((match) => match[1]!);
  return [...new Set(imported)].filter(
    (name) => needed.has(name) && !BROWSER_PACKAGES.has(name),
  );
}
