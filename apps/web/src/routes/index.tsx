import { Meta, Title } from "@solidjs/meta";
import type { RouteDefinition } from "@solidjs/router";
import { createMemo } from "solid-js";
import { Catalog } from "../components/Catalog";
import { SiteHeader } from "../components/SiteHeader";
import { getCards } from "../lib/courses";
import { getStandings } from "../lib/progress";

const DESCRIPTION =
  "Programming courses you do on your machine: read the lesson in the browser and solve the exercises in your editor.";

export const route = {
  preload: () => {
    void getCards();
    void getStandings();
  },
} satisfies RouteDefinition;

export default function Home() {
  const cards = createMemo(() => getCards());
  const standings = createMemo(() => getStandings());
  return (
    <>
      <Title>rising.sh / Learn</Title>
      <Meta name="description" content={DESCRIPTION} />
      <SiteHeader />
      <Catalog cards={cards()} standings={standings()} />
    </>
  );
}
