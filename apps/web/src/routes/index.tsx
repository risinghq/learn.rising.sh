import type { RouteDefinition } from "@solidjs/router";
import { createMemo } from "solid-js";
import { Catalog } from "../components/Catalog";
import { PageHead } from "../components/PageHead";
import { SiteHeader } from "../components/SiteHeader";
import { getCards } from "../lib/courses";
import { getStandings } from "../lib/progress";

const DESCRIPTION =
  "Programming courses you do on your machine: read the lesson in the browser and solve the exercises in your editor.";

export const route = {
  preload: async () => {
    const [courses, progress] = await Promise.all([
      import("../lib/courses"),
      import("../lib/progress"),
    ]);
    void courses.getCards();
    void progress.getStandings();
  },
} satisfies RouteDefinition;

export default function Home() {
  const cards = createMemo(() => getCards());
  const standings = createMemo(() => getStandings());
  return (
    <>
      <PageHead trail={[]} path="/" description={DESCRIPTION} />
      <SiteHeader />
      <Catalog cards={cards()} standings={standings()} />
    </>
  );
}
